import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import { decryptSecret } from "@/lib/security/crypto";
import { AI_SLOTS, VISION_LLM_PRESETS } from "@/lib/ai/presets";

const VISION_OCR_PROMPT =
  "Extract exact real estate facts cleanly from this brochure page as concise Markdown: project name, RERA ID, BHK types, carpet/built-up area, prices, amenities, payment schedule, and location distances. Do NOT invent or estimate missing numbers.";

/**
 * Extracts structured Markdown facts from an image-heavy real estate brochure page
 * using the workspace's LLM_VISION credential chain
 * (Google AI Studio gemma-4-31b-it -> OpenRouter nvidia/nemotron-3.5-super-vl:free).
 */
export async function extractBrochurePageWithVision(
  workspaceId: string,
  pageImageBase64: string,
  mimeType: string,
  options?: { fetchImpl?: typeof fetch }
): Promise<string> {
  const doFetch = options?.fetchImpl ?? fetch;
  const rows = await prisma.providerCredential
    .findMany({
      where: { workspaceId, role: "LLM_VISION", isActive: true },
    })
    .catch(() => []);

  const candidates: Array<{
    provider: string;
    apiKey: string;
    baseUrl: string;
    model: string;
    headers: Record<string, string>;
  }> = [];

  for (const slot of AI_SLOTS) {
    const row = rows.find((r) => r.slot === slot);
    if (!row?.apiKeyEncrypted) continue;
    try {
      const apiKey = decryptSecret(row.apiKeyEncrypted);
      if (!apiKey) continue;
      const preset = VISION_LLM_PRESETS[row.provider];
      candidates.push({
        provider: row.provider,
        apiKey,
        baseUrl: row.baseUrl?.trim() || preset?.baseUrl || "",
        model: row.model?.trim() || preset?.defaultModel || "",
        headers: { ...(preset?.defaultHeaders ?? {}) },
      });
    } catch {
      continue;
    }
  }

  // Env fallbacks
  if (candidates.length === 0) {
    const envProvider = process.env.VISION_LLM_PROVIDER?.trim();
    const envKey = process.env.VISION_LLM_API_KEY?.trim();
    if (envProvider && envKey) {
      const preset = VISION_LLM_PRESETS[envProvider];
      if (preset) {
        candidates.push({
          provider: envProvider,
          apiKey: envKey,
          baseUrl: preset.baseUrl,
          model: process.env.VISION_LLM_MODEL?.trim() || preset.defaultModel,
          headers: { ...(preset.defaultHeaders ?? {}) },
        });
      }
    }
    if (process.env.GOOGLE_AI_API_KEY?.trim()) {
      candidates.push({
        provider: "google_ai_studio",
        apiKey: process.env.GOOGLE_AI_API_KEY.trim(),
        baseUrl: VISION_LLM_PRESETS.google_ai_studio.baseUrl,
        model: "gemma-4-31b-it",
        headers: {},
      });
    }
    if (process.env.OPENROUTER_API_KEY?.trim()) {
      candidates.push({
        provider: "openrouter",
        apiKey: process.env.OPENROUTER_API_KEY.trim(),
        baseUrl: VISION_LLM_PRESETS.openrouter.baseUrl,
        model: "nvidia/nemotron-3.5-super-vl:free",
        headers: { ...(VISION_LLM_PRESETS.openrouter.defaultHeaders ?? {}) },
      });
    }
  }

  if (candidates.length === 0) {
    throw new Error("No LLM_VISION credential configured.");
  }

  const dataUrl = `data:${mimeType || "application/pdf"};base64,${pageImageBase64}`;
  let lastError: unknown = new Error("All LLM_VISION candidates failed.");

  for (const c of candidates) {
    try {
      const url = `${c.baseUrl.replace(/\/+$/, "")}/chat/completions`;
      const res = await doFetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${c.apiKey}`,
          "Content-Type": "application/json",
          ...c.headers,
        },
        body: JSON.stringify({
          model: c.model,
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: VISION_OCR_PROMPT },
                { type: "image_url", image_url: { url: dataUrl } },
              ],
            },
          ],
          max_tokens: 2048,
        }),
      });

      if (!res.ok) {
        logger.warn("Vision OCR candidate failed", {
          provider: c.provider,
          model: c.model,
          status: res.status,
        });
        lastError = new Error(`${c.provider} Vision HTTP ${res.status}`);
        continue;
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = json.choices?.[0]?.message?.content?.trim() || "";
      if (text) return text;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Vision OCR failed.");
}
