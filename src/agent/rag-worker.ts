import { randomUUID } from "node:crypto";
import { embedTexts } from "../lib/ai/embedding-client";
import { extractBrochurePageWithVision } from "../lib/ai/vision-ocr";
import { prisma } from "../lib/db/prisma";
import { logger } from "../lib/observability/logger";
import { chunkKnowledgeText, isLowTextDensity } from "../lib/rag/chunking";
import { formatVectorLiteral } from "../lib/rag/embeddings";
import { invalidateRagCache } from "../lib/rag/search";

function extractBasicText(buffer: Buffer, mimeType: string): {
  text: string;
  estimatedPages: number;
} {
  if (mimeType.startsWith("text/") || mimeType.includes("markdown")) {
    const text = buffer.toString("utf8");
    return { text, estimatedPages: Math.max(1, Math.ceil(text.length / 2200)) };
  }

  const raw = buffer.toString("latin1");
  const pageMatches = raw.match(/\/Type\s*\/Page\b/g);
  const estimatedPages = Math.max(1, pageMatches?.length ?? 1);

  const textMatches: string[] = [];
  const regex = /\(([^()]{3,})\)\s*Tj/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const cleaned = match[1].replace(/\\([()\\])/g, "$1").trim();
    if (cleaned.length >= 2) textMatches.push(cleaned);
  }

  return { text: textMatches.join(" "), estimatedPages };
}

/**
 * Stage 1: Claims UPLOADED KnowledgeDocuments via FOR UPDATE SKIP LOCKED,
 * extracts text (falling back to Vision-LLM OCR via `LLM_VISION` chain on low-density PDFs),
 * and pauses at EXTRACTED_PREVIEW for admin review.
 */
export async function processUploadedKnowledgeDocs(limit = 3): Promise<{
  claimed: number;
  previewReady: number;
  failed: number;
}> {
  const docs = await prisma.$transaction(async (tx) =>
    tx.$queryRaw<
      Array<{
        id: string;
        projectId: string;
        filename: string;
        mimeType: string;
        storageUrl: string;
      }>
    >`
      SELECT "id", "projectId", "filename", "mimeType", "storageUrl"
      FROM "KnowledgeDocument"
      WHERE "status" = 'UPLOADED'
      ORDER BY "createdAt" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    `
  );

  let previewReady = 0;
  let failed = 0;

  for (const doc of docs) {
    try {
      const project = await prisma.project.findUnique({
        where: { id: doc.projectId },
        select: { workspaceId: true },
      });
      if (!project) continue;

      let fileBytes: Buffer;
      if (doc.storageUrl.startsWith("data:")) {
        const b64 = doc.storageUrl.split(",")[1] || "";
        fileBytes = Buffer.from(b64, "base64");
      } else {
        const res = await fetch(doc.storageUrl);
        if (!res.ok) throw new Error(`Failed to fetch storageUrl: HTTP ${res.status}`);
        fileBytes = Buffer.from(await res.arrayBuffer());
      }

      const extracted = extractBasicText(fileBytes, doc.mimeType);
      let finalText = extracted.text.trim();
      let usedVisionOcr = false;

      if (isLowTextDensity(finalText, extracted.estimatedPages)) {
        logger.info("Low PDF text density detected; running Vision OCR chain", {
          documentId: doc.id,
          projectId: doc.projectId,
        });
        const visionText = await extractBrochurePageWithVision(
          project.workspaceId,
          fileBytes.toString("base64"),
          doc.mimeType
        );
        if (visionText) {
          finalText = visionText;
          usedVisionOcr = true;
        }
      }

      if (!finalText) throw new Error("No readable text extracted.");

      await prisma.knowledgeDocument.update({
        where: { id: doc.id },
        data: {
          status: "EXTRACTED_PREVIEW",
          usedVisionOcr,
          extractedTextPreview: finalText.slice(0, 50_000),
          errorMessage: null,
        },
      });
      previewReady += 1;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Extraction failed";
      await prisma.knowledgeDocument.update({
        where: { id: doc.id },
        data: { status: "FAILED", errorMessage: msg.slice(0, 400) },
      });
      failed += 1;
      logger.error("KnowledgeDocument extraction failed", { documentId: doc.id, error: msg });
    }
  }

  return { claimed: docs.length, previewReady, failed };
}

/**
 * Stage 2: Claims INDEXING KnowledgeDocuments, chunks at 350–500 tokens (60 overlap),
 * embeds in batches using unified 1024-dim embedTexts(), records embeddingProvider +
 * embeddingModel on KnowledgeDocument for vector-space integrity, and bumps knowledgeVersion.
 */
export async function indexApprovedKnowledgeDocs(limit = 3): Promise<{
  claimed: number;
  indexed: number;
  failed: number;
}> {
  const docs = await prisma.$transaction(async (tx) =>
    tx.$queryRaw<
      Array<{
        id: string;
        projectId: string;
        filename: string;
        approvedText: string | null;
        extractedTextPreview: string | null;
      }>
    >`
      SELECT "id", "projectId", "filename", "approvedText", "extractedTextPreview"
      FROM "KnowledgeDocument"
      WHERE "status" = 'INDEXING'
      ORDER BY "updatedAt" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    `
  );

  let indexed = 0;
  let failed = 0;

  for (const doc of docs) {
    try {
      const textToIndex = (doc.approvedText || doc.extractedTextPreview || "").trim();
      if (!textToIndex) throw new Error("Approved text is empty.");

      const project = await prisma.project.findUnique({
        where: { id: doc.projectId },
        select: { workspaceId: true },
      });
      if (!project) continue;

      const chunks = chunkKnowledgeText(textToIndex, {
        targetTokens: 420,
        maxTokens: 500,
        overlapTokens: 60,
      });

      const embedded = await embedTexts(
        project.workspaceId,
        chunks.map((c) => c.content),
        { inputType: "document" }
      ).catch(() => null);

      await prisma.knowledgeChunk.deleteMany({ where: { documentId: doc.id } });

      for (let i = 0; i < chunks.length; i += 1) {
        const chunk = chunks[i];
        const vec = embedded?.vectors?.[i];
        const chunkId = `chk_${randomUUID().replace(/-/g, "").slice(0, 20)}`;

        if (vec) {
          const vecLiteral = formatVectorLiteral(vec);
          await prisma.$executeRaw`
            INSERT INTO "KnowledgeChunk" ("id", "documentId", "projectId", "chunkIndex", "content", "tokenCount", "embedding", "contentTsv", "createdAt")
            VALUES (
              ${chunkId},
              ${doc.id},
              ${doc.projectId},
              ${chunk.chunkIndex},
              ${chunk.content},
              ${chunk.tokenCount},
              ${vecLiteral}::vector,
              to_tsvector('english', ${chunk.content}),
              NOW()
            )
          `;
        } else {
          await prisma.$executeRaw`
            INSERT INTO "KnowledgeChunk" ("id", "documentId", "projectId", "chunkIndex", "content", "tokenCount", "contentTsv", "createdAt")
            VALUES (
              ${chunkId},
              ${doc.id},
              ${doc.projectId},
              ${chunk.chunkIndex},
              ${chunk.content},
              ${chunk.tokenCount},
              to_tsvector('english', ${chunk.content}),
              NOW()
            )
          `;
        }
      }

      await prisma.$transaction([
        prisma.knowledgeDocument.update({
          where: { id: doc.id },
          data: {
            status: "READY",
            chunkCount: chunks.length,
            embeddingProvider: embedded?.provider ?? null,
            embeddingModel: embedded?.model ?? null,
            errorMessage: null,
          },
        }),
        prisma.project.update({
          where: { id: doc.projectId },
          data: { knowledgeVersion: { increment: 1 } },
        }),
      ]);

      invalidateRagCache(doc.projectId);
      indexed += 1;
      logger.info("KnowledgeDocument indexed", {
        documentId: doc.id,
        projectId: doc.projectId,
        chunkCount: chunks.length,
        embeddingProvider: embedded?.provider ?? "keyword_only",
        embeddingModel: embedded?.model ?? "none",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Indexing failed";
      await prisma.knowledgeDocument.update({
        where: { id: doc.id },
        data: { status: "FAILED", errorMessage: msg.slice(0, 400) },
      });
      failed += 1;
      logger.error("KnowledgeDocument indexing failed", { documentId: doc.id, error: msg });
    }
  }

  return { claimed: docs.length, indexed, failed };
}
