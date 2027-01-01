import type { ResolvedWorkspaceKeys } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import {
  sanitizeSnippetForVoice,
  wrapRagSnippetsSafely,
} from "@/lib/rag/chunking";
import {
  formatVectorLiteral,
  generateEmbedding768,
} from "@/lib/rag/embeddings";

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
 * Strictly project-scoped hybrid pgvector + tsvector RAG retrieval.
 * Returns top 3 concise, TTS-ready snippets wrapped inside prompt-injection-safe
 * `<knowledge_facts>` data delimiters.
 */
export async function searchProjectKnowledge(params: {
  projectId: string;
  knowledgeVersion: number;
  query: string;
  keys?: Partial<ResolvedWorkspaceKeys>;
  limit?: number;
}): Promise<{
  cached: boolean;
  mode: "hybrid" | "keyword";
  snippets: RagSearchSnippet[];
  formattedContext: string;
}> {
  const limit = Math.min(3, Math.max(1, params.limit ?? 3));
  const cleanQuery = params.query.trim().toLowerCase().slice(0, 240);
  const cacheKey = `${params.projectId}:${params.knowledgeVersion}:${cleanQuery}`;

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
  let mode: "hybrid" | "keyword" = "keyword";

  const queryVec = await generateEmbedding768(cleanQuery, {
    keys: params.keys,
  }).catch(() => null);

  if (queryVec) {
    mode = "hybrid";
    const vecLiteral = formatVectorLiteral(queryVec);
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
      // Fallback to keyword search if pgvector extension isn't enabled yet
      mode = "keyword";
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
            OR c."content" ILIKE ${"%" + cleanQuery.split(/\s+/)[0] + "%"}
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

  return { cached: false, mode, snippets, formattedContext };
}
