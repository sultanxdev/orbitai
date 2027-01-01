import type { ResolvedWorkspaceKeys } from "@/lib/config/runtime-config";

export const EMBEDDING_DIMENSIONS = 768;

/**
 * Generates a 768-dim embedding using Google AI Studio Embedding API (primary)
 * or an OpenAI-compatible /embeddings endpoint fallback.
 */
export async function generateEmbedding768(
  text: string,
  options?: {
    keys?: Partial<ResolvedWorkspaceKeys>;
    fetchImpl?: typeof fetch;
  }
): Promise<number[] | null> {
  const doFetch = options?.fetchImpl ?? fetch;
  const input = text.trim().slice(0, 6000);
  if (!input) return null;

  // 1) Google AI Studio gemini-embedding-001 (outputDimensionality: 768)
  const googleKey =
    options?.keys?.google_ai?.primary || process.env.GOOGLE_AI_API_KEY?.trim();
  if (googleKey) {
    const model = process.env.GOOGLE_EMBEDDING_MODEL?.trim() || "text-embedding-004";
    const res = await doFetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:embedContent?key=${encodeURIComponent(googleKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: { parts: [{ text: input }] },
          outputDimensionality: EMBEDDING_DIMENSIONS,
        }),
      }
    );

    if (res.ok) {
      const json = (await res.json()) as { embedding?: { values?: number[] } };
      const values = json?.embedding?.values;
      if (Array.isArray(values) && values.length === EMBEDDING_DIMENSIONS) {
        return values;
      }
    }
  }

  // 2) OpenAI-compatible /embeddings endpoint fallback (e.g., OpenAI text-embedding-3-small)
  const openAiKey =
    options?.keys?.openai?.primary || process.env.OPENAI_API_KEY?.trim();
  if (openAiKey) {
    const baseUrl = (
      options?.keys?.openai?.baseUrl || "https://api.openai.com/v1"
    ).replace(/\/+$/, "");
    const res = await doFetch(`${baseUrl}/embeddings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_EMBEDDING_MODEL?.trim() || "text-embedding-3-small",
        input,
        dimensions: EMBEDDING_DIMENSIONS,
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as { data?: Array<{ embedding?: number[] }> };
      const values = json?.data?.[0]?.embedding;
      if (Array.isArray(values) && values.length === EMBEDDING_DIMENSIONS) {
        return values;
      }
    }
  }

  return null;
}

export function formatVectorLiteral(values: number[]): string {
  return `[${values.map((v) => (Number.isFinite(v) ? v.toFixed(6) : "0")).join(",")}]`;
}
