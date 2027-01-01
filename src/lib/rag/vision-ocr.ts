import type { ResolvedWorkspaceKeys } from "@/lib/config/runtime-config";
import { logger } from "@/lib/observability/logger";

export interface VisionOcrResult {
  used: boolean;
  text: string;
  provider?: string;
  model?: string;
  error?: string;
}

/**
 * Vision-LLM OCR fallback for image-heavy Canva / builder brochures when
 * embedded PDF text density is low.
 * Supports OpenRouter (`nvidia/nemotron-3.5-super-vl:free`) and
 * Google AI Studio (`gemma-4-31b-it`).
 */
export async function runVisionOcrFallback(params: {
  fileBytes: Buffer;
  mimeType: string;
  filename: string;
  keys?: Partial<ResolvedWorkspaceKeys>;
  fetchImpl?: typeof fetch;
}): Promise<VisionOcrResult> {
  const doFetch = params.fetchImpl ?? fetch;

  const candidates: Array<{
    provider: string;
    baseUrl: string;
    apiKey: string;
    model: string;
  }> = [];

  const openRouterKey =
    params.keys?.openrouter?.primary || process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    candidates.push({
      provider: "openrouter",
      baseUrl: params.keys?.openrouter?.baseUrl || "https://openrouter.ai/api/v1",
      apiKey: openRouterKey,
      model:
        process.env.VISION_OCR_MODEL_OPENROUTER?.trim() ||
        "nvidia/nemotron-3.5-super-vl:free",
    });
  }

  const googleKey =
    params.keys?.google_ai?.primary || process.env.GOOGLE_AI_API_KEY?.trim();
  if (googleKey) {
    candidates.push({
      provider: "google_ai",
      baseUrl:
        params.keys?.google_ai?.baseUrl ||
        "https://generativelanguage.googleapis.com/v1beta/openai/",
      apiKey: googleKey,
      model: process.env.VISION_OCR_MODEL_GOOGLE?.trim() || "gemma-4-31b-it",
    });
  }

  if (candidates.length === 0) {
    return {
      used: false,
      text: "",
      error: "No Vision-LLM API key configured (OpenRouter or Google AI Studio).",
    };
  }

  const dataUrl = `data:${params.mimeType || "application/pdf"};base64,${params.fileBytes.toString(
    "base64"
  )}`;

  for (const c of candidates) {
    try {
      const url = `${c.baseUrl.replace(/\/+$/, "")}/chat/completions`;
      const res = await doFetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${c.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: c.model,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `Extract ALL readable real estate brochure facts verbatim (project name, pricing, carpet areas, BHK configurations, RERA ID, possession date, payment plan, amenities, address, FAQs) from "${params.filename}". Output clean plain text with section headings. Do not invent facts.`,
                },
                {
                  type: "image_url",
                  image_url: { url: dataUrl },
                },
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
        continue;
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = json?.choices?.[0]?.message?.content?.trim() || "";
      if (text.length > 20) {
        return { used: true, text, provider: c.provider, model: c.model };
      }
    } catch (err) {
      logger.warn("Vision OCR network error", {
        provider: c.provider,
        error: err instanceof Error ? err.message : "unknown",
      });
    }
  }

  return {
    used: false,
    text: "",
    error: "All configured Vision-LLM OCR candidates failed.",
  };
}
