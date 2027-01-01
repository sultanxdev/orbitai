import {
  embedTexts,
  rerankSnippets,
  resolveActiveEmbeddingIdentity,
} from "@/lib/ai/embedding-client";
import type { ResolvedWorkspaceKeys } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import {
  sanitizeSnippetForVoice,
  wrapRagSnippetsSafely,
} from "@/lib/rag/chunking";
import { formatVectorLiteral } from "@/lib/rag/embeddings";

export interface RagSearchSnippet {
  chunkId: string;
  source: string;
  content: string;
  score: number;
}

const MAX_CACHE_ENTRIES = 250;
const ragQueryCache = new Map<
  string,
  { formatted: string; snippets: RagSearchSnippet[]; expiresAt: number }
>();

export function invalidateRagCache(projectId?: string) {
  if (!projectId) {
    ragQueryCache.clear();
    return;
  }
  for (const key of ragQueryCache.keys()) {
    if (key.startsWith(`${projectId}:`)) ragQueryCache.delete(key);
  }
}

/**
 * Checks whether stored KnowledgeDocument embeddings match the workspace's active
 * embedding provider + model. Protects against garbage cosine scores across incompatible spaces.
 */
export function isVectorSpaceCompatible(
  active: { provider: string; model: string } | null,
  docs: Array<{ embeddingProvider: string | null; embeddingModel: string | null }>
): boolean {
  if (!active || docs.length === 0) return false;
  return docs.every(
    (d) =>
      d.embeddingProvider === active.provider && d.embeddingModel === active.model
  );
}

/**
 * Strictly project-scoped hybrid pgvector(1024) + tsvector RAG retrieval
 * with optional Voyage reranking (top-10 -> top-3).
 */
export async function searchProjectKnowledge(params: {
  workspaceId?: string;
  projectId: string;
  knowledgeVersion: number;
  query: string;
  keys?: Partial<ResolvedWorkspaceKeys>;
  limit?: number;
}): Promise<{
  cached: boolean;
  mode: "hybrid" | "hybrid_reranked" | "keyword";
  vectorSpaceMismatch?: boolean;
  snippets: RagSearchSnippet[];
  formattedContext: string;
}> {
  const limit = Math.min(3, Math.max(1, params.limit ?? 3));
  const cleanQuery = params.query.trim().toLowerCase().slice(0, 240);
  const cacheKey = `${params.projectId}:${params.knowledgeVersion}:${cleanQuery}`;
  const workspaceId = params.workspaceId ?? "default";

  const cached = ragQueryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return {
      cached: true,
      mode: "hybrid",
      snippets: cached.snippets,
      formattedContext: cached.formatted,
    };
  }

  let snippets: RagSearchSnippet[] = [];
  let mode: "hybrid" | "hybrid_reranked" | "keyword" = "keyword";
  let vectorSpaceMismatch = false;

  const [activeEmbed, readyDocs] = await Promise.all([
    resolveActiveEmbeddingIdentity(workspaceId),
    prisma.knowledgeDocument
      .findMany({
        where: { projectId: params.projectId, status: "READY" },
        select: { embeddingProvider: true, embeddingModel: true },
      })
      .catch(() => []),
  ]);

  if (activeEmbed && readyDocs.length > 0 && !isVectorSpaceCompatible(activeEmbed, readyDocs)) {
    vectorSpaceMismatch = true;
    logger.warn(
      "Embedding model mismatch detected for project; falling back to keyword tsvector search until re-indexed",
      {
        projectId: params.projectId,
        activeProvider: activeEmbed.provider,
        activeModel: activeEmbed.model,
      }
    );
  } else if (activeEmbed) {
    const embedded = await embedTexts(workspaceId, [cleanQuery], {
      inputType: "query",
    }).catch(() => null);

    if (embedded?.vectors?.[0]) {
      mode = "hybrid";
      const vecLiteral = formatVectorLiteral(embedded.vectors[0]);
      try {
        const rows = await prisma.$queryRaw<
          Array<{
            id: string;
            content: string;
            filename: string;
            score: number;
          }>
        >`
          SELECT
            c."id",
            c."content",
            d."filename",
            (
              COALESCE(1 - (c."embedding" <=> ${vecLiteral}::vector), 0) * 0.72 +
              LEAST(1.0, COALESCE(ts_rank_cd(c."contentTsv", plainto_tsquery('english', ${cleanQuery})), 0)) * 0.28
            ) AS score
          FROM "KnowledgeChunk" c
          INNER JOIN "KnowledgeDocument" d ON d."id" = c."documentId"
          WHERE c."projectId" = ${params.projectId}
            AND d."status" = 'READY'
            AND d."embeddingProvider" = ${activeEmbed.provider}
            AND d."embeddingModel" = ${activeEmbed.model}
          ORDER BY score DESC
          LIMIT 10
        `;

        if (rows.length > 0) {
          const ranked = await rerankSnippets(
            workspaceId,
            cleanQuery,
            rows.map((r) => r.content),
            limit
          );
          if (rows.length > limit) mode = "hybrid_reranked";

          snippets = ranked.map((r) => {
            const hit = rows[r.index];
            return {
              chunkId: hit.id,
              source: hit.filename,
              content: sanitizeSnippetForVoice(hit.content),
              score: Number((r.score ?? hit.score ?? 0).toFixed(4)),
            };
          });
        }
      } catch {
        mode = "keyword";
      }
    }
  }

  if (snippets.length === 0) {
    try {
      const rows = await prisma.$queryRaw<
        Array<{
          id: string;
          content: string;
          filename: string;
          score: number;
        }>
      >`
        SELECT
          c."id",
          c."content",
          d."filename",
          COALESCE(ts_rank_cd(c."contentTsv", plainto_tsquery('english', ${cleanQuery})), 0) AS score
        FROM "KnowledgeChunk" c
        INNER JOIN "KnowledgeDocument" d ON d."id" = c."documentId"
        WHERE c."projectId" = ${params.projectId}
          AND d."status" = 'READY'
          AND (
            c."contentTsv" @@ plainto_tsquery('english', ${cleanQuery})
            OR c."content" ILIKE ${"%" + (cleanQuery.split(/\s+/)[0] || cleanQuery) + "%"}
          )
        ORDER BY score DESC
        LIMIT ${limit}
      `;

      snippets = rows.map((r) => ({
        chunkId: r.id,
        source: r.filename,
        content: sanitizeSnippetForVoice(r.content),
        score: Number((r.score ?? 0).toFixed(4)),
      }));
    } catch {
      snippets = [];
    }
  }

  const formattedContext = wrapRagSnippetsSafely(snippets);

  if (ragQueryCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = ragQueryCache.keys().next().value;
    if (oldest) ragQueryCache.delete(oldest);
  }
  ragQueryCache.set(cacheKey, {
    formatted: formattedContext,
    snippets,
    expiresAt: Date.now() + 5 * 60_000,
  });

  return { cached: false, mode, vectorSpaceMismatch, snippets, formattedContext };
}
