import { prisma } from "@/lib/db/prisma";
import { sendTelegramAlert } from "@/lib/notifications/telegram";
import { logger } from "@/lib/observability/logger";
import { decryptSecret } from "@/lib/security/crypto";
import {
  AI_SLOTS,
  getPreset,
  VOICE_LLM_PRESETS,
  type AiSlot,
} from "@/lib/ai/presets";

export type HealthStatus = "OK" | "RATE_LIMITED" | "AUTH_ERROR" | "ERROR";

export interface ResolvedVoiceLLM {
  credentialId?: string;
  provider: string;
  slot: AiSlot;
  apiKey: string;
  baseUrl: string;
  model: string;
  headers: Record<string, string>;
  disableReasoning: boolean;
}

const failoverAlertTimestamps = new Map<string, number>();
const ALERT_DEBOUNCE_MS = 5 * 60_000;

export function classifyHealthStatus(params: {
  statusCode?: number;
  error?: unknown;
}): HealthStatus {
  if (params.statusCode === 401 || params.statusCode === 403) return "AUTH_ERROR";
  if (params.statusCode === 429) return "RATE_LIMITED";
  if (params.statusCode && params.statusCode >= 200 && params.statusCode < 300) {
    return "OK";
  }

  const msg =
    params.error instanceof Error ? params.error.message : String(params.error ?? "");
  if (/\b(401|403)\b/.test(msg)) return "AUTH_ERROR";
  if (/\b429\b/.test(msg)) return "RATE_LIMITED";
  return "ERROR";
}

/**
 * Generates OpenAI-compatible chat request body with thinking/reasoning tokens
 * explicitly disabled so live voice TTS never stalls behind chain-of-thought.
 */
export function buildVoiceRequestBody(
  provider: string,
  body: Record<string, unknown>,
  options?: { disableReasoning?: boolean; baseUrl?: string }
): Record<string, unknown> {
  const disable = options?.disableReasoning !== false;
  if (!disable) return body;

  const isOpenRouter =
    provider === "openrouter" || Boolean(options?.baseUrl?.includes("openrouter.ai"));

  if (isOpenRouter) {
    return {
      ...body,
      reasoning: { enabled: false },
    };
  }

  return {
    ...body,
    reasoning_effort: "none",
  };
}

export function buildVoiceHeaders(
  provider: string,
  extraConfig?: Record<string, unknown> | null
): Record<string, string> {
  const preset = VOICE_LLM_PRESETS[provider];
  const headers: Record<string, string> = {
    ...(preset?.defaultHeaders ?? {}),
  };

  if (extraConfig?.headers && typeof extraConfig.headers === "object") {
    for (const [k, v] of Object.entries(extraConfig.headers as Record<string, unknown>)) {
      if (typeof v === "string" && v.trim()) headers[k] = v.trim();
    }
  }
  return headers;
}

export function shouldSendDebouncedAlert(key: string, now = Date.now()): boolean {
  const last = failoverAlertTimestamps.get(key) ?? 0;
  if (now - last < ALERT_DEBOUNCE_MS) return false;
  failoverAlertTimestamps.set(key, now);
  return true;
}

export function updateCredentialHealthAsync(params: {
  credentialId?: string;
  status: HealthStatus;
  error?: string | null;
}) {
  if (!params.credentialId) return;
  void prisma.providerCredential
    .update({
      where: { id: params.credentialId },
      data: {
        lastHealthStatus: params.status,
        lastError: params.status === "OK" ? null : (params.error ?? "Unknown error").slice(0, 300),
        lastCheckedAt: new Date(),
      },
    })
    .catch((err) => {
      logger.warn("Async ProviderCredential health update failed", {
        credentialId: params.credentialId,
        error: err instanceof Error ? err.message : "unknown",
      });
    });
}

function resolveEnvVoiceFallbacks(
  env: Record<string, string | undefined> = process.env
): ResolvedVoiceLLM[] {
  const results: ResolvedVoiceLLM[] = [];

  const envEntries: Array<{
    slot: AiSlot;
    provider?: string;
    apiKey?: string;
    model?: string;
    baseUrl?: string;
  }> = [
    {
      slot: "PRIMARY",
      provider: env.LLM_PRIMARY_PROVIDER?.trim() || (env.GOOGLE_AI_API_KEY ? "google_ai_studio" : undefined),
      apiKey: env.LLM_PRIMARY_API_KEY?.trim() || env.GOOGLE_AI_API_KEY?.trim(),
      model: env.LLM_PRIMARY_MODEL?.trim(),
      baseUrl: env.LLM_PRIMARY_BASE_URL?.trim(),
    },
    {
      slot: "SECONDARY",
      provider: env.LLM_SECONDARY_PROVIDER?.trim() || (env.OPENROUTER_API_KEY ? "openrouter" : undefined),
      apiKey: env.LLM_SECONDARY_API_KEY?.trim() || env.OPENROUTER_API_KEY?.trim(),
      model: env.LLM_SECONDARY_MODEL?.trim(),
      baseUrl: env.LLM_SECONDARY_BASE_URL?.trim(),
    },
    {
      slot: "TERTIARY",
      provider: env.GROQ_API_KEY
        ? "groq"
        : env.SARVAM_API_KEY
          ? "sarvam"
          : env.OPENAI_API_KEY
            ? "openai_compatible"
            : undefined,
      apiKey: env.GROQ_API_KEY?.trim() || env.SARVAM_API_KEY?.trim() || env.OPENAI_API_KEY?.trim(),
      model: env.LLM_MODEL?.trim(),
      baseUrl: env.LLM_BASE_URL?.trim(),
    },
  ];

  for (const item of envEntries) {
    if (!item.provider || !item.apiKey) continue;
    const preset = getPreset("LLM_VOICE", item.provider);
    const baseUrl = item.baseUrl || preset?.baseUrl || "";
    const model = item.model || preset?.defaultModel || "";
    if (!baseUrl || !model) continue;

    results.push({
      provider: item.provider,
      slot: item.slot,
      apiKey: item.apiKey,
      baseUrl,
      model,
      headers: buildVoiceHeaders(item.provider),
      disableReasoning: true,
    });
  }

  return results;
}

/**
 * Resolves the PRIMARY -> SECONDARY -> TERTIARY Voice LLM credential chain
 * from PostgreSQL, falling back cleanly to `.env` defaults if no DB keys exist.
 */
export async function resolveVoiceLLMChain(
  workspaceId: string,
  env: Record<string, string | undefined> = process.env
): Promise<ResolvedVoiceLLM[]> {
  const rows = await prisma.providerCredential
    .findMany({
      where: { workspaceId, role: "LLM_VOICE", isActive: true },
    })
    .catch(() => []);

  const chain: ResolvedVoiceLLM[] = [];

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

    const preset = getPreset("LLM_VOICE", row.provider);
    const baseUrl = row.baseUrl?.trim() || preset?.baseUrl || "";
    const model = row.model?.trim() || preset?.defaultModel || "";
    if (!baseUrl || !model) continue;

    const extra =
      row.extraConfigJson && typeof row.extraConfigJson === "object"
        ? (row.extraConfigJson as Record<string, unknown>)
        : null;

    chain.push({
      credentialId: row.id,
      provider: row.provider,
      slot,
      apiKey,
      baseUrl,
      model,
      headers: buildVoiceHeaders(row.provider, extra),
      disableReasoning: extra?.disableReasoning !== false,
    });
  }

  if (chain.length > 0) return chain;
  return resolveEnvVoiceFallbacks(env);
}

/**
 * Deterministic failover runner across PRIMARY -> SECONDARY -> TERTIARY slots.
 * Fails over on HTTP 401, 403, 429, 5xx, or timeout (> 4s TTFT).
 */
export async function executeVoiceLLMWithFailover<T>(params: {
  workspaceId: string;
  chain: ResolvedVoiceLLM[];
  invoke: (candidate: ResolvedVoiceLLM) => Promise<T>;
  alertTelegramChatId?: string | null;
  telegramBotToken?: string | null;
  onHealth?: (credentialId: string | undefined, status: HealthStatus, error?: string) => void;
  onAlert?: (message: string) => void;
}): Promise<{ result: T; used: ResolvedVoiceLLM; failedOver: boolean }> {
  let lastError: unknown = new Error("No LLM_VOICE credentials configured");

  for (let i = 0; i < params.chain.length; i += 1) {
    const candidate = params.chain[i];
    try {
      const result = await params.invoke(candidate);
      if (params.onHealth) params.onHealth(candidate.credentialId, "OK");
      else updateCredentialHealthAsync({ credentialId: candidate.credentialId, status: "OK" });
      return { result, used: candidate, failedOver: i > 0 };
    } catch (err) {
      lastError = err;
      const status = classifyHealthStatus({ error: err });
      const errText = err instanceof Error ? err.message : String(err);

      if (params.onHealth) params.onHealth(candidate.credentialId, status, errText);
      else
        updateCredentialHealthAsync({
          credentialId: candidate.credentialId,
          status,
          error: errText,
        });

      const hasNext = i < params.chain.length - 1;
      if (i === 0 && hasNext && shouldSendDebouncedAlert(`${params.workspaceId}:${candidate.provider}:${status}`)) {
        const msg = `LLM_VOICE failover triggered: ${candidate.provider} (${candidate.slot}, ${candidate.model}) hit ${status} (${errText.slice(0, 120)}). Switching to ${params.chain[i + 1].provider} (${params.chain[i + 1].slot}).`;
        if (params.onAlert) params.onAlert(msg);
        else
          void sendTelegramAlert(msg, {
            chatId: params.alertTelegramChatId,
            botToken: params.telegramBotToken,
          });
      }
    }
  }

  throw lastError;
}
