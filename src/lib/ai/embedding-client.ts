import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import { decryptSecret } from "@/lib/security/crypto";
import {
  AI_SLOTS,
  EMBEDDING_PRESETS,
  LOCKED_EMBEDDING_DIMENSIONS,
  RERANKER_PRESETS,
  type AiSlot,
} from "@/lib/ai/presets";

export interface ResolvedEmbeddingCredential {
  credentialId?: string;
  slot: AiSlot;
  provider: string;
  apiKey: string;
  baseUrl?: string;
  model: string;
  extraConfig?: Record<string, unknown> | null;
}

export function l2Normalize(vector: number[]): number[] {
  let sumSq = 0;
  for (const v of vector) sumSq += v * v;
  const norm = Math.sqrt(sumSq);
  if (!norm || !Number.isFinite(norm)) return vector;
  return vector.map((v) => v / norm);
}

export function formatVectorLiteral(values: number[]): string {
  return `[${values.map((v) => (Number.isFinite(v) ? v.toFixed(6) : "0")).join(",")}]`;
}

export function assertEmbeddingDims1024(vector: number[], label: string): number[] {
  if (!Array.isArray(vector) || vector.length !== LOCKED_EMBEDDING_DIMENSIONS) {
    throw new Error(
      `Embedding dimension mismatch from ${label}: expected ${LOCKED_EMBEDDING_DIMENSIONS}, received ${Array.isArray(vector) ? vector.length : "non-array"}.`
    );
  }
  return l2Normalize(vector);
}

/**
 * Vector-space integrity guard:
 * Never silently fail over embeddings between DIFFERENT providers or models.
 */
export function canFailoverEmbeddingSlots(
  primary: Pick<ResolvedEmbeddingCredential, "provider" | "model">,
  candidate: Pick<ResolvedEmbeddingCredential, "provider" | "model">
): boolean {
  return (
    primary.provider.toLowerCase() === candidate.provider.toLowerCase() &&
    primary.model.toLowerCase() === candidate.model.toLowerCase()
  );
}

export async function resolveEmbeddingCredentials(
  workspaceId: string,
  env: Record<string, string | undefined> = process.env
): Promise<ResolvedEmbeddingCredential[]> {
  const rows = await prisma.providerCredential
    .findMany({
      where: { workspaceId, role: "EMBEDDING", isActive: true },
    })
    .catch(() => []);

  const list: ResolvedEmbeddingCredential[] = [];
  for (const slot of AI_SLOTS) {
    const row = rows.find((r) => r.slot === slot);
    if (!row || !row.apiKeyEncrypted) continue;
    let apiKey: string | null = null;
    try {
      apiKey = decryptSecret(row.apiKeyEncrypted);
    } catch {
      continue;
    }
    if (!apiKey) continue;

    const preset = EMBEDDING_PRESETS[row.provider];
    list.push({
      credentialId: row.id,
      slot,
      provider: row.provider,
      apiKey,
      baseUrl: row.baseUrl?.trim() || preset?.baseUrl,
      model: row.model?.trim() || preset?.defaultModel || "",
      extraConfig:
        row.extraConfigJson && typeof row.extraConfigJson === "object"
          ? (row.extraConfigJson as Record<string, unknown>)
          : null,
    });
  }

  if (list.length > 0) return list;

  // Env fallback
  const provider = env.EMBEDDING_PROVIDER?.trim() || (env.VOYAGE_API_KEY ? "voyage" : env.GOOGLE_AI_API_KEY ? "google_ai_studio" : "");
  const apiKey =
    env.EMBEDDING_API_KEY?.trim() ||
    (provider === "voyage" ? env.VOYAGE_API_KEY?.trim() : "") ||
    (provider === "google_ai_studio" ? env.GOOGLE_AI_API_KEY?.trim() : "") ||
    "";

  if (!provider || !apiKey) return [];
  const preset = EMBEDDING_PRESETS[provider];
  return [
    {
      slot: "PRIMARY",
      provider,
      apiKey,
      baseUrl: preset?.baseUrl,
      model: env.EMBEDDING_MODEL?.trim() || preset?.defaultModel || "",
      extraConfig: env.CLOUDFLARE_ACCOUNT_ID
        ? { cloudflareAccountId: env.CLOUDFLARE_ACCOUNT_ID.trim() }
        : null,
    },
  ];
}

export async function resolveActiveEmbeddingIdentity(
  workspaceId: string
): Promise<{ provider: string; model: string } | null> {
  const creds = await resolveEmbeddingCredentials(workspaceId);
  if (creds.length === 0) return null;
  return { provider: creds[0].provider, model: creds[0].model };
}

async function fetchWith429Backoff(
  doFetch: typeof fetch,
  url: string,
  init: RequestInit,
  maxRetries = 2
): Promise<Response> {
  let attempt = 0;
  while (true) {
    const res = await doFetch(url, init);
    if (res.status !== 429 || attempt >= maxRetries) return res;
    attempt += 1;
    await new Promise((r) => setTimeout(r, 300 * 2 ** attempt));
  }
}

async function callSingleEmbeddingBatch(
  cred: ResolvedEmbeddingCredential,
  texts: string[],
  inputType: "document" | "query",
  doFetch: typeof fetch
): Promise<number[][]> {
  if (cred.provider === "voyage") {
    const url = cred.baseUrl || "https://api.voyageai.com/v1/embeddings";
    const res = await fetchWith429Backoff(doFetch, url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cred.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: cred.model || "voyage-4-lite",
        input: texts,
        input_type: inputType,
        output_dimension: LOCKED_EMBEDDING_DIMENSIONS,
      }),
    });
    if (!res.ok) throw new Error(`Voyage HTTP ${res.status}`);
    const json = (await res.json()) as { data?: Array<{ embedding: number[] }> };
    return (json.data ?? []).map((d) =>
      assertEmbeddingDims1024(d.embedding, `${cred.provider}:${cred.model}`)
    );
  }

  if (cred.provider === "cloudflare_ai") {
    const accountId =
      (typeof cred.extraConfig?.cloudflareAccountId === "string" &&
        cred.extraConfig.cloudflareAccountId.trim()) ||
      process.env.CLOUDFLARE_ACCOUNT_ID?.trim() ||
      "";
    if (!accountId) throw new Error("CLOUDFLARE_ACCOUNT_ID missing for cloudflare_ai embeddings.");

    const modelPath = cred.model || "@cf/baai/bge-m3";
    const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      accountId
    )}/ai/run/${modelPath}`;
    const res = await fetchWith429Backoff(doFetch, url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cred.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: texts }),
    });
    if (!res.ok) throw new Error(`Cloudflare AI HTTP ${res.status}`);
    const json = (await res.json()) as { result?: { data?: number[][] } };
    return (json.result?.data ?? []).map((vec) =>
      assertEmbeddingDims1024(vec, `${cred.provider}:${modelPath}`)
    );
  }

  if (cred.provider === "google_ai_studio") {
    const taskType = inputType === "document" ? "RETRIEVAL_DOCUMENT" : "RETRIEVAL_QUERY";
    const model = cred.model || "gemini-embedding-2";
    const vectors: number[][] = [];
    for (const text of texts) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:embedContent?key=${encodeURIComponent(cred.apiKey)}`;
      const res = await fetchWith429Backoff(doFetch, url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: { parts: [{ text }] },
          outputDimensionality: LOCKED_EMBEDDING_DIMENSIONS,
          taskType,
        }),
      });
      if (!res.ok) throw new Error(`Google AI Studio Embedding HTTP ${res.status}`);
      const json = (await res.json()) as { embedding?: { values?: number[] } };
      vectors.push(
        assertEmbeddingDims1024(json.embedding?.values ?? [], `${cred.provider}:${model}`)
      );
    }
    return vectors;
  }

  // Generic OpenAI-compatible / Ollama / vLLM embeddings
  const rawBase = (cred.baseUrl || "https://api.openai.com/v1/embeddings").replace(/\/+$/, "");
  const url = rawBase.endsWith("/embeddings") ? rawBase : `${rawBase}/embeddings`;
  const res = await fetchWith429Backoff(doFetch, url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cred.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: cred.model || "text-embedding-3-small",
      input: texts,
      dimensions: LOCKED_EMBEDDING_DIMENSIONS,
    }),
  });
  if (!res.ok) throw new Error(`OpenAI-compatible Embedding HTTP ${res.status}`);
  const json = (await res.json()) as { data?: Array<{ embedding: number[] }> };
  return (json.data ?? []).map((d) =>
    assertEmbeddingDims1024(d.embedding, `${cred.provider}:${cred.model}`)
  );
}

/**
 * Generates L2-normalized 1024-dim embeddings in batches of max 32 texts.
 * Strictly refuses silent cross-model failover: only retries secondary slot
 * if it matches the exact same provider + model.
 */
export async function embedTexts(
  workspaceId: string,
  texts: string[],
  options: { inputType: "document" | "query" },
  deps?: {
    credentialsOverride?: ResolvedEmbeddingCredential[];
    fetchImpl?: typeof fetch;
  }
): Promise<{ vectors: number[][]; provider: string; model: string }> {
  const doFetch = deps?.fetchImpl ?? fetch;
  const allCreds =
    deps?.credentialsOverride ?? (await resolveEmbeddingCredentials(workspaceId));

  if (allCreds.length === 0) {
    throw new Error("No EMBEDDING credential configured for this workspace.");
  }

  const primary = allCreds[0];
  const compatibleSlots = allCreds.filter((c) => canFailoverEmbeddingSlots(primary, c));

  if (allCreds.length > compatibleSlots.length) {
    logger.warn("Skipping incompatible fallback EMBEDDING slot to protect vector space integrity", {
      workspaceId,
      primary: `${primary.provider}:${primary.model}`,
    });
  }

  let lastErr: unknown;
  for (const cred of compatibleSlots) {
    try {
      const vectors: number[][] = [];
      for (let i = 0; i < texts.length; i += 32) {
        const batch = texts.slice(i, i + 32);
        const batchVectors = await callSingleEmbeddingBatch(
          cred,
          batch,
          options.inputType,
          doFetch
        );
        if (batchVectors.length !== batch.length) {
          throw new Error(
            `Expected ${batch.length} embeddings, received ${batchVectors.length}.`
          );
        }
        vectors.push(...batchVectors);
      }
      return { vectors, provider: cred.provider, model: cred.model };
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("Embedding failed");
}

/**
 * Optional Voyage AI reranker (top-10 -> top-3).
 * Gracefully returns the original order if no RERANKER credential is configured.
 */
export async function rerankSnippets(
  workspaceId: string,
  query: string,
  documents: string[],
  topK = 3,
  deps?: {
    credentialOverride?: { provider: string; apiKey: string; model: string; baseUrl?: string } | null;
    fetchImpl?: typeof fetch;
  }
): Promise<Array<{ index: number; score: number }>> {
  const safeTopK = Math.min(documents.length, Math.max(1, topK));
  if (documents.length === 0) return [];

  let cred = deps?.credentialOverride;
  if (cred === undefined) {
    const row = await prisma.providerCredential
      .findFirst({
        where: { workspaceId, role: "RERANKER", isActive: true },
        orderBy: { slot: "asc" },
      })
      .catch(() => null);

    if (row?.apiKeyEncrypted) {
      try {
        const apiKey = decryptSecret(row.apiKeyEncrypted);
        if (apiKey) {
          cred = {
            provider: row.provider,
            apiKey,
            model: row.model || RERANKER_PRESETS.voyage.defaultModel,
            baseUrl: row.baseUrl || RERANKER_PRESETS.voyage.baseUrl,
          };
        }
      } catch {
        cred = null;
      }
    } else if (process.env.RERANKER_API_KEY?.trim()) {
      cred = {
        provider: process.env.RERANKER_PROVIDER?.trim() || "voyage",
        apiKey: process.env.RERANKER_API_KEY.trim(),
        model: process.env.RERANKER_MODEL?.trim() || RERANKER_PRESETS.voyage.defaultModel,
        baseUrl: RERANKER_PRESETS.voyage.baseUrl,
      };
    } else {
      cred = null;
    }
  }

  // Graceful passthrough when unconfigured
  if (!cred) {
    return documents.slice(0, safeTopK).map((_, idx) => ({
      index: idx,
      score: 1 - idx * 0.01,
    }));
  }

  try {
    const doFetch = deps?.fetchImpl ?? fetch;
    const url = cred.baseUrl || RERANKER_PRESETS.voyage.baseUrl;
    const res = await doFetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cred.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        documents,
        model: cred.model || "rerank-3-lite",
        top_k: safeTopK,
      }),
    });

    if (!res.ok) {
      logger.warn("Reranker returned non-OK; using original order", { status: res.status });
      return documents.slice(0, safeTopK).map((_, idx) => ({ index: idx, score: 1 - idx * 0.01 }));
    }

    const json = (await res.json()) as {
      data?: Array<{ index: number; relevance_score: number }>;
    };
    const ranked = (json.data ?? [])
      .map((d) => ({ index: d.index, score: d.relevance_score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, safeTopK);

    return ranked.length > 0
      ? ranked
      : documents.slice(0, safeTopK).map((_, idx) => ({ index: idx, score: 1 - idx * 0.01 }));
  } catch (err) {
    logger.warn("Reranker failed; using original order", {
      error: err instanceof Error ? err.message : "unknown",
    });
    return documents.slice(0, safeTopK).map((_, idx) => ({ index: idx, score: 1 - idx * 0.01 }));
  }
}
