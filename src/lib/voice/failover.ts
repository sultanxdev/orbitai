import {
  SLOT_ORDER,
  type CredentialSlot,
  type ProviderId,
  type ResolvedWorkspaceKeys,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { sendTelegramAlert } from "@/lib/notifications/telegram";
import { logger } from "@/lib/observability/logger";

export interface LlmProviderPreset {
  provider: ProviderId;
  label: string;
  baseUrl: string;
  defaultModel: string;
  suggestedModels: string[];
  supportsOpenRouterReasoningObject?: boolean;
}

export const LLM_PROVIDER_PRESETS: Record<string, LlmProviderPreset> = {
  google_ai: {
    provider: "google_ai",
    label: "Google AI Studio (OpenAI-Compat)",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    defaultModel: "gemini-3.5-flash-lite",
    suggestedModels: ["gemini-3.5-flash-lite", "gemma-4-26b-a4b-it"],
  },
  openrouter: {
    provider: "openrouter",
    label: "OpenRouter (Free Tier Ready)",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "google/gemma-4-26b-a4b-it:free",
    suggestedModels: ["google/gemma-4-26b-a4b-it:free"],
    supportsOpenRouterReasoningObject: true,
  },
  groq: {
    provider: "groq",
    label: "Groq Cloud",
    baseUrl: "https://api.groq.com/openai/v1",
    defaultModel: "qwen/qwen3.8-27b",
    suggestedModels: ["qwen/qwen3.8-27b", "llama-3.3-70b-versatile"],
  },
  sarvam: {
    provider: "sarvam",
    label: "Sarvam AI",
    baseUrl: "https://api.sarvam.ai/v1",
    defaultModel: "sarvam-105b",
    suggestedModels: ["sarvam-105b"],
  },
  openai: {
    provider: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    defaultModel: "gpt-4o-mini",
    suggestedModels: ["gpt-4o-mini", "gpt-4.1-mini"],
  },
  custom_llm: {
    provider: "custom_llm",
    label: "Custom OpenAI-Compatible",
    baseUrl: "",
    defaultModel: "",
    suggestedModels: [],
  },
};

export interface LlmCandidate {
  credentialId?: string;
  provider: string;
  slot: CredentialSlot;
  apiKey: string;
  baseUrl: string;
  model: string;
  disableReasoning: boolean;
  useOpenRouterReasoningObject: boolean;
}

const DEFAULT_PROVIDER_PRIORITY: readonly (keyof ResolvedWorkspaceKeys)[] = [
  "google_ai",
  "openrouter",
  "groq",
  "openai",
  "custom_llm",
  "sarvam",
];

/**
 * Orders LLM candidates across slots (primary -> secondary -> tertiary)
 * so free-tier providers fail over cleanly before hitting Sarvam/OpenAI fallbacks.
 */
export function buildLlmCandidateChain(
  keys?: Partial<ResolvedWorkspaceKeys>,
  env: Record<string, string | undefined> = process.env
): LlmCandidate[] {
  const candidates: LlmCandidate[] = [];
  const seen = new Set<string>();

  const pushUnique = (candidate: LlmCandidate) => {
    const keyHash = `${candidate.baseUrl}|${candidate.model}|${candidate.apiKey.slice(-6)}`;
    if (seen.has(keyHash)) return;
    seen.add(keyHash);
    candidates.push(candidate);
  };

  // First pass: slot-major order (all primary slots, then secondary, then tertiary)
  for (const slot of SLOT_ORDER) {
    for (const provider of DEFAULT_PROVIDER_PRIORITY) {
      const set = keys?.[provider];
      const slotRecord = set?.slots.find((s) => s.slot === slot);
      const preset = LLM_PROVIDER_PRESETS[provider];

      const apiKey =
        slotRecord?.apiKey ||
        (slot === "primary" ? set?.primary : slot === "secondary" ? set?.secondary : set?.tertiary) ||
        null;

      if (!apiKey) continue;

      const baseUrl = slotRecord?.baseUrl || set?.baseUrl || preset?.baseUrl || "";
      if (!baseUrl) continue;

      const model =
        slotRecord?.model ||
        set?.model ||
        preset?.defaultModel ||
        env.LLM_MODEL?.trim() ||
        "sarvam-105b";

      pushUnique({
        credentialId: slotRecord?.id,
        provider,
        slot,
        apiKey,
        baseUrl,
        model,
        disableReasoning: true,
        useOpenRouterReasoningObject: Boolean(
          preset?.supportsOpenRouterReasoningObject || baseUrl.includes("openrouter.ai")
        ),
      });
    }
  }

  // Env fallback if workspace credentials are empty
  const envFallbacks: Array<{
    provider: ProviderId;
    apiKey?: string;
    baseUrl?: string;
    model?: string;
  }> = [
    {
      provider: "custom_llm",
      apiKey: env.OPENAI_API_KEY?.trim() || env.SARVAM_API_KEY?.trim(),
      baseUrl: env.LLM_BASE_URL?.trim(),
      model: env.LLM_MODEL?.trim(),
    },
    {
      provider: "google_ai",
      apiKey: env.GOOGLE_AI_API_KEY?.trim(),
    },
    {
      provider: "openrouter",
      apiKey: env.OPENROUTER_API_KEY?.trim(),
    },
    {
      provider: "groq",
      apiKey: env.GROQ_API_KEY?.trim(),
    },
    {
      provider: "openai",
      apiKey: env.OPENAI_API_KEY?.trim(),
    },
    {
      provider: "sarvam",
      apiKey: env.SARVAM_API_KEY?.trim(),
    },
  ];

  for (const fb of envFallbacks) {
    if (!fb.apiKey) continue;
    const preset = LLM_PROVIDER_PRESETS[fb.provider];
    const baseUrl = fb.baseUrl || preset?.baseUrl || "";
    if (!baseUrl) continue;
    pushUnique({
      provider: fb.provider,
      slot: "primary",
      apiKey: fb.apiKey,
      baseUrl,
      model: fb.model || preset?.defaultModel || "sarvam-105b",
      disableReasoning: true,
      useOpenRouterReasoningObject: Boolean(
        preset?.supportsOpenRouterReasoningObject || baseUrl.includes("openrouter.ai")
      ),
    });
  }

  return candidates;
}

/**
 * Explicitly disables thinking/reasoning tokens on live voice calls so TTS never
 * stalls behind hidden chain-of-thought output.
 */
export function buildVoiceNoReasoningBody(
  body: Record<string, unknown>,
  options: { useOpenRouterReasoningObject?: boolean } = {}
): Record<string, unknown> {
  const next: Record<string, unknown> = {
    ...body,
    reasoning_effort: "none",
  };
  if (options.useOpenRouterReasoningObject) {
    next.reasoning = { enabled: false };
  }
  return next;
}

export function classifyFailoverError(err: unknown): {
  failoverEligible: boolean;
  reason: string;
  statusCode?: number;
} {
  const message = err instanceof Error ? err.message : String(err ?? "unknown error");
  const statusMatch = message.match(/\b(401|403|408|429|500|502|503|504)\b/);
  const statusCode = statusMatch ? Number(statusMatch[1]) : undefined;

  const isTimeout = /timeout|timed out|abort|etimedout/i.test(message);
  const failoverEligible = Boolean(statusCode !== undefined || isTimeout);

  return {
    failoverEligible,
    statusCode,
    reason: isTimeout
      ? "timeout"
      : statusCode
        ? `HTTP ${statusCode}`
        : message.slice(0, 160),
  };
}

export async function recordCredentialHealth(params: {
  credentialId?: string;
  status: "ok" | "error";
  error?: string | null;
}) {
  if (!params.credentialId) return;
  try {
    await prisma.providerCredential.update({
      where: { id: params.credentialId },
      data: {
        lastHealthStatus: params.status,
        lastError: params.status === "ok" ? null : (params.error ?? "Unknown error").slice(0, 300),
        lastCheckedAt: new Date(),
      },
    });
  } catch (err) {
    logger.warn("Failed to persist ProviderCredential health status", {
      credentialId: params.credentialId,
      error: err instanceof Error ? err.message : "unknown",
    });
  }
}

export async function selectHealthySarvamKey(params: {
  keys: Partial<ResolvedWorkspaceKeys>;
  alertTelegramChatId?: string | null;
  telegramBotToken?: string | null;
  probeFn?: (apiKey: string) => Promise<{ ok: boolean; error?: string }>;
}): Promise<{ apiKey: string | null; slot: CredentialSlot; failedOver: boolean }> {
  const sarvam = params.keys.sarvam;
  const ordered: Array<{ slot: CredentialSlot; key: string; id?: string }> = [];

  for (const slot of SLOT_ORDER) {
    const rec = sarvam?.slots.find((s) => s.slot === slot);
    const key =
      rec?.apiKey ||
      (slot === "primary"
        ? sarvam?.primary
        : slot === "secondary"
          ? sarvam?.secondary
          : sarvam?.tertiary) ||
      null;
    if (key) ordered.push({ slot, key, id: rec?.id });
  }

  if (ordered.length === 0) {
    return {
      apiKey: process.env.SARVAM_API_KEY?.trim() || null,
      slot: "primary",
      failedOver: false,
    };
  }

  if (!params.probeFn || ordered.length === 1) {
    return { apiKey: ordered[0].key, slot: ordered[0].slot, failedOver: false };
  }

  for (let i = 0; i < ordered.length; i += 1) {
    const item = ordered[i];
    const probe = await params.probeFn(item.key);
    await recordCredentialHealth({
      credentialId: item.id,
      status: probe.ok ? "ok" : "error",
      error: probe.error,
    });

    if (probe.ok) {
      if (i > 0) {
        await sendTelegramAlert(
          `Sarvam STT/TTS auto-failover triggered: switched to ${item.slot} key after primary failure.`,
          {
            chatId: params.alertTelegramChatId,
            botToken: params.telegramBotToken,
          }
        );
      }
      return { apiKey: item.key, slot: item.slot, failedOver: i > 0 };
    }
  }

  return { apiKey: ordered[0].key, slot: ordered[0].slot, failedOver: false };
}

/**
 * Live connection probe used by Settings -> API Keys & Failover ("Test Connection").
 */
export async function testProviderConnection(params: {
  provider: string;
  apiKey: string;
  baseUrl?: string;
  model?: string;
  extraConfig?: Record<string, unknown> | null;
  fetchImpl?: typeof fetch;
}): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const startedAt = Date.now();
  const doFetch = params.fetchImpl ?? fetch;

  try {
    if (params.provider === "telegram") {
      const chatId =
        typeof params.extraConfig?.chatId === "string"
          ? params.extraConfig.chatId
          : undefined;
      const res = await doFetch(`https://api.telegram.org/bot${params.apiKey}/getMe`);
      const latencyMs = Date.now() - startedAt;
      if (!res.ok) {
        return { ok: false, latencyMs, message: `Telegram HTTP ${res.status}` };
      }
      return {
        ok: true,
        latencyMs,
        message: chatId ? `Telegram bot OK (target chat ${chatId})` : "Telegram bot token valid",
      };
    }

    if (params.provider === "resend") {
      const res = await doFetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${params.apiKey}` },
      });
      const latencyMs = Date.now() - startedAt;
      return res.ok
        ? { ok: true, latencyMs, message: "Resend API key valid" }
        : { ok: false, latencyMs, message: `Resend HTTP ${res.status}` };
    }

    if (params.provider === "msg91" || params.provider === "fast2sms") {
      return {
        ok: params.apiKey.trim().length >= 8,
        latencyMs: Date.now() - startedAt,
        message:
          params.apiKey.trim().length >= 8
            ? `${params.provider.toUpperCase()} key format valid (DLT live test wired in Phase 4)`
            : "Key looks too short",
      };
    }

    const preset = LLM_PROVIDER_PRESETS[params.provider];
    const baseUrl = (params.baseUrl || preset?.baseUrl || "").replace(/\/+$/, "");
    const model = params.model || preset?.defaultModel;
    if (!baseUrl || !model) {
      return { ok: false, latencyMs: 0, message: "Base URL and model are required" };
    }

    const body = buildVoiceNoReasoningBody(
      {
        model,
        messages: [{ role: "user", content: "Reply with OK" }],
        max_tokens: 5,
      },
      {
        useOpenRouterReasoningObject: Boolean(
          preset?.supportsOpenRouterReasoningObject || baseUrl.includes("openrouter.ai")
        ),
      }
    );

    const res = await doFetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const latencyMs = Date.now() - startedAt;
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        latencyMs,
        message: `HTTP ${res.status}: ${errText.slice(0, 140) || "Request rejected"}`,
      };
    }

    return { ok: true, latencyMs, message: `Connected (${model} · ${latencyMs}ms)` };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      message: err instanceof Error ? err.message : "Connection failed",
    };
  }
}
