import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import { decryptSecret } from "@/lib/security/crypto";

export const DEFAULT_WORKSPACE_ID = "default";

export type CredentialSlot = "primary" | "secondary" | "tertiary";

export type ProviderId =
  | "google_ai"
  | "google_ai_studio"
  | "openrouter"
  | "groq"
  | "openai"
  | "openai_compatible"
  | "custom_llm"
  | "sarvam"
  | "voyage"
  | "cloudflare_ai"
  | "livekit"
  | "msg91"
  | "fast2sms"
  | "resend"
  | "telegram";

export const SLOT_ORDER: readonly CredentialSlot[] = [
  "primary",
  "secondary",
  "tertiary",
] as const;

export interface ResolvedCredentialSlot {
  id?: string;
  provider: ProviderId | string;
  slot: CredentialSlot;
  apiKey: string | null;
  baseUrl?: string;
  model?: string;
  extraConfig: Record<string, unknown> | null;
}

export interface ResolvedKeySet {
  primary: string | null;
  secondary: string | null;
  tertiary: string | null;
  model?: string;
  baseUrl?: string;
  extraConfig: Record<string, unknown> | null;
  slots: ResolvedCredentialSlot[];
}

export interface ResolvedWorkspaceKeys {
  google_ai: ResolvedKeySet;
  openrouter: ResolvedKeySet;
  groq: ResolvedKeySet;
  openai: ResolvedKeySet;
  custom_llm: ResolvedKeySet;
  sarvam: ResolvedKeySet;
  livekit: ResolvedKeySet;
  msg91: ResolvedKeySet;
  fast2sms: ResolvedKeySet;
  resend: ResolvedKeySet;
  telegram: ResolvedKeySet;
}

export interface CallRuntimeConfig {
  configVersion: number;
  workspace: {
    id: string;
    name: string;
    accentColor: string;
    logoUrl: string | null;
    isDialingPaused: boolean;
    maxDailyCalls: number;
    maxDailyCallMinutes: number;
    maxConcurrentCalls: number;
    callingStartMin: number;
    callingEndMin: number;
    maxCallDurationSec: number;
    ratePerMinuteInr: number;
    defaultAgentName: string;
    defaultLanguage: string;
    defaultVoiceId: string;
    ownerAlertEmail: string | null;
    ownerTelegramChatId: string | null;
  };
  project: {
    id: string;
    name: string;
    slug: string;
    isDefaultFallback: boolean;
    knowledgeVersion: number;
    location: string;
    reraId: string | null;
    minPriceLakhs: number | null;
    maxPriceLakhs: number | null;
    priceDisplayText: string | null;
    bhkConfigs: string[];
    amenities: string | null;
    brochureUrl: string | null;
    mapsUrl: string | null;
    pronunciationDictId: string | null;
    systemPromptExtra: string | null;
    salesRepEmail: string | null;
    salesRepTelegramId: string | null;
  };
  adForm: {
    id: string;
    metaFormId: string;
    campaignName: string;
    openingHook: string | null;
  } | null;
  enquiry: {
    id: string;
    source: string;
    status: string;
    score: number;
    tier: string;
    heat: string;
    bhk: string | null;
    budget: string | null;
    purpose: string | null;
    visitSlot: string | null;
    brochureSent: boolean;
  };
  contact: {
    id: string;
    name: string;
    phoneE164: string;
    optedOut: boolean;
  };
  effectiveAgentName: string;
  effectiveLanguage: string;
  effectiveLanguageCode: string;
  effectiveVoiceId: string;
  openingHook: string;
  alertEmail: string | null;
  alertTelegramChatId: string | null;
  keys: ResolvedWorkspaceKeys;
}

const CACHE_TTL_MS = 30_000;
const workspaceCredCache = new Map<
  string,
  { expiresAt: number; configVersion: number; keys: ResolvedWorkspaceKeys }
>();

export function invalidateRuntimeConfigCache(workspaceId?: string) {
  if (workspaceId) workspaceCredCache.delete(workspaceId);
  else workspaceCredCache.clear();
}

export function mapLanguageToSarvamCode(language: string | null | undefined): string {
  switch ((language || "hinglish").toLowerCase()) {
    case "english":
    case "en":
    case "en-in":
      return "en-IN";
    case "hindi":
    case "hi":
    case "hi-in":
      return "hi-IN";
    case "hinglish":
    default:
      return "hi-IN";
  }
}

/**
 * Pure inheritance resolver: Env Fallback -> Workspace -> Project Override -> AdForm Override.
 * Exported for deterministic unit testing without a database.
 */
export function resolveEffectiveCallConfig(input: {
  env: Record<string, string | undefined>;
  workspace: {
    defaultAgentName?: string | null;
    defaultLanguage?: string | null;
    defaultVoiceId?: string | null;
    ownerAlertEmail?: string | null;
    ownerTelegramChatId?: string | null;
  };
  project: {
    name: string;
    isDefaultFallback?: boolean;
    agentNameOverride?: string | null;
    languageOverride?: string | null;
    voiceIdOverride?: string | null;
    salesRepEmail?: string | null;
    salesRepTelegramId?: string | null;
  };
  adForm?: { openingHook?: string | null } | null;
}) {
  const effectiveAgentName =
    input.project.agentNameOverride?.trim() ||
    input.workspace.defaultAgentName?.trim() ||
    input.env.DEFAULT_AGENT_NAME?.trim() ||
    "Riya";

  const effectiveLanguage =
    input.project.languageOverride?.trim() ||
    input.workspace.defaultLanguage?.trim() ||
    input.env.DEFAULT_LANGUAGE?.trim() ||
    "hinglish";

  const effectiveVoiceId =
    input.project.voiceIdOverride?.trim() ||
    input.workspace.defaultVoiceId?.trim() ||
    input.env.DEFAULT_VOICE_ID?.trim() ||
    "priya";

  const openingHook =
    input.adForm?.openingHook?.trim() ||
    (input.project.isDefaultFallback
      ? "Aapne abhi hamare property ad par enquiry ki thi."
      : `Aapne abhi ${input.project.name} ke liye enquiry ki thi.`);

  const alertEmail =
    input.project.salesRepEmail?.trim() ||
    input.workspace.ownerAlertEmail?.trim() ||
    null;

  const alertTelegramChatId =
    input.project.salesRepTelegramId?.trim() ||
    input.workspace.ownerTelegramChatId?.trim() ||
    input.env.TELEGRAM_ADMIN_CHAT_ID?.trim() ||
    null;

  return {
    effectiveAgentName,
    effectiveLanguage,
    effectiveLanguageCode: mapLanguageToSarvamCode(effectiveLanguage),
    effectiveVoiceId,
    openingHook,
    alertEmail,
    alertTelegramChatId,
  };
}

function getRedisRestConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function readRedisConfigVersion(workspaceId: string): Promise<number | null> {
  const redis = getRedisRestConfig();
  if (!redis) return null;
  try {
    const key = `orbitai:config_version:${workspaceId}`;
    const res = await fetch(`${redis.url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${redis.token}` },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string | number | null };
    const n = Number(json?.result);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

async function writeRedisConfigVersion(workspaceId: string, version: number): Promise<void> {
  const redis = getRedisRestConfig();
  if (!redis) return;
  try {
    const key = `orbitai:config_version:${workspaceId}`;
    await fetch(`${redis.url}/set/${encodeURIComponent(key)}/${version}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${redis.token}` },
    });
  } catch (err) {
    logger.warn("Failed to publish configVersion to Redis", {
      workspaceId,
      version,
      error: err instanceof Error ? err.message : "unknown",
    });
  }
}

/**
 * Call after saving Settings / Credentials / Kill Switch so both Cloudflare Workers
 * and the persistent Node.js LiveKit voice worker invalidate stale config caches.
 */
export async function bumpWorkspaceConfigVersion(
  workspaceId: string = DEFAULT_WORKSPACE_ID
): Promise<number> {
  const updated = await prisma.workspace.update({
    where: { id: workspaceId },
    data: { configVersion: { increment: 1 } },
    select: { configVersion: true },
  });
  invalidateRuntimeConfigCache(workspaceId);
  await writeRedisConfigVersion(workspaceId, updated.configVersion);
  return updated.configVersion;
}

export function buildEmptyKeySet(): ResolvedKeySet {
  return {
    primary: null,
    secondary: null,
    tertiary: null,
    extraConfig: null,
    slots: [],
  };
}

export async function loadWorkspaceKeys(
  workspaceId: string = DEFAULT_WORKSPACE_ID,
  options?: { knownConfigVersion?: number }
): Promise<ResolvedWorkspaceKeys> {
  const cached = workspaceCredCache.get(workspaceId);
  const now = Date.now();

  if (cached && cached.expiresAt > now) {
    const versionMismatch =
      options?.knownConfigVersion !== undefined &&
      options.knownConfigVersion > cached.configVersion;

    if (!versionMismatch) {
      const redisVersion = await readRedisConfigVersion(workspaceId);
      if (redisVersion === null || redisVersion <= cached.configVersion) {
        return cached.keys;
      }
    }
  }

  const [workspaceRow, creds] = await Promise.all([
    prisma.workspace
      .findUnique({ where: { id: workspaceId }, select: { configVersion: true } })
      .catch(() => null),
    prisma.providerCredential
      .findMany({ where: { workspaceId, isActive: true } })
      .catch(() => []),
  ]);

  const safeDecrypt = (val: string | null | undefined): string | null => {
    if (!val) return null;
    try {
      return decryptSecret(val);
    } catch (err) {
      logger.warn("Failed to decrypt provider credential", {
        workspaceId,
        error: err instanceof Error ? err.message : "unknown",
      });
      return null;
    }
  };

  const pick = (
    provider: ProviderId,
    envFallback?: string,
    roleFilter?: "LLM_VOICE" | "LLM_VISION" | "EMBEDDING" | "RERANKER" | "STT" | "TTS"
  ): ResolvedKeySet => {
    const orderedSlots: ResolvedCredentialSlot[] = [];

    for (const slot of SLOT_ORDER) {
      const upperSlot = slot.toUpperCase();
      const row = creds.find(
        (c) =>
          c.provider === provider &&
          c.slot === upperSlot &&
          (!roleFilter || c.role === roleFilter)
      );
      if (!row) continue;
      orderedSlots.push({
        id: row.id,
        provider,
        slot,
        apiKey: safeDecrypt(row.apiKeyEncrypted),
        baseUrl: row.baseUrl ?? undefined,
        model: row.model ?? undefined,
        extraConfig:
          row.extraConfigJson && typeof row.extraConfigJson === "object"
            ? (row.extraConfigJson as Record<string, unknown>)
            : null,
      });
    }

    const primarySlot = orderedSlots.find((s) => s.slot === "primary");
    const secondarySlot = orderedSlots.find((s) => s.slot === "secondary");
    const tertiarySlot = orderedSlots.find((s) => s.slot === "tertiary");

    return {
      primary: primarySlot?.apiKey || envFallback?.trim() || null,
      secondary: secondarySlot?.apiKey || null,
      tertiary: tertiarySlot?.apiKey || null,
      model: primarySlot?.model ?? secondarySlot?.model ?? tertiarySlot?.model,
      baseUrl: primarySlot?.baseUrl ?? secondarySlot?.baseUrl ?? tertiarySlot?.baseUrl,
      extraConfig:
        primarySlot?.extraConfig ??
        secondarySlot?.extraConfig ??
        tertiarySlot?.extraConfig ??
        null,
      slots: orderedSlots,
    };
  };

  const keys: ResolvedWorkspaceKeys = {
    google_ai: pick("google_ai_studio", process.env.GOOGLE_AI_API_KEY, "LLM_VOICE"),
    openrouter: pick("openrouter", process.env.OPENROUTER_API_KEY, "LLM_VOICE"),
    groq: pick("groq", process.env.GROQ_API_KEY, "LLM_VOICE"),
    openai: pick("openai_compatible", process.env.OPENAI_API_KEY, "LLM_VOICE"),
    custom_llm: pick(
      "openai_compatible",
      process.env.LLM_BASE_URL ? process.env.OPENAI_API_KEY || process.env.SARVAM_API_KEY : undefined,
      "LLM_VOICE"
    ),
    sarvam: pick("sarvam", process.env.SARVAM_API_KEY, "STT"),
    livekit: pick("livekit", process.env.LIVEKIT_API_SECRET),
    msg91: pick("msg91", process.env.MSG91_AUTH_KEY),
    fast2sms: pick("fast2sms", process.env.FAST2SMS_API_KEY),
    resend: pick("resend", process.env.RESEND_API_KEY),
    telegram: pick("telegram", process.env.TELEGRAM_BOT_TOKEN),
  };

  const configVersion = workspaceRow?.configVersion ?? options?.knownConfigVersion ?? 1;
  workspaceCredCache.set(workspaceId, {
    expiresAt: now + CACHE_TTL_MS,
    configVersion,
    keys,
  });
  return keys;
}

export async function ensureDefaultWorkspace() {
  const existing = await prisma.workspace.findUnique({
    where: { id: DEFAULT_WORKSPACE_ID },
  });
  if (existing) return existing;

  const legacy = await prisma.companyProfile
    .findUnique({ where: { id: DEFAULT_WORKSPACE_ID } })
    .catch(() => null);

  return prisma.workspace.upsert({
    where: { id: DEFAULT_WORKSPACE_ID },
    update: {},
    create: {
      id: DEFAULT_WORKSPACE_ID,
      name: legacy?.companyName || "OrbitAI Real Estate",
      slug: "default",
      configVersion: 1,
      defaultAgentName: legacy?.agentName || "Riya",
      ownerAlertEmail: legacy?.ownerAlertEmail || null,
      ratePerMinuteInr: legacy?.ratePerMinuteInr ?? Number(process.env.PRICE_PER_MINUTE_INR || 4),
    },
  });
}

export async function loadMetaSecrets(workspaceId: string = DEFAULT_WORKSPACE_ID): Promise<{
  pageId: string | null;
  verifyToken: string | null;
  appSecret: string | null;
  pageAccessToken: string | null;
  webhookApiKey: string | null;
  autoDialEnabled: boolean;
}> {
  const [meta, legacy] = await Promise.all([
    prisma.metaConfig.findUnique({ where: { workspaceId } }).catch(() => null),
    prisma.companyProfile.findUnique({ where: { id: DEFAULT_WORKSPACE_ID } }).catch(() => null),
  ]);

  const safeDecrypt = (val: string | null | undefined): string | null => {
    if (!val) return null;
    try {
      return decryptSecret(val);
    } catch {
      return null;
    }
  };

  return {
    pageId: meta?.pageId ?? null,
    verifyToken:
      safeDecrypt(meta?.verifyTokenEncrypted) ||
      process.env.META_WEBHOOK_VERIFY_TOKEN?.trim() ||
      null,
    appSecret:
      safeDecrypt(meta?.appSecretEncrypted) || process.env.META_APP_SECRET?.trim() || null,
    pageAccessToken:
      safeDecrypt(meta?.pageAccessTokenEncrypted) ||
      process.env.META_PAGE_ACCESS_TOKEN?.trim() ||
      null,
    webhookApiKey: meta?.webhookApiKey ?? legacy?.webhookApiKey ?? null,
    autoDialEnabled: meta?.autoDialEnabled ?? true,
  };
}

export async function loadCallRuntimeConfig(params: {
  workspaceId: string;
  projectId: string;
  adFormMappingId?: string | null;
  enquiryId: string;
  expectedConfigVersion?: number;
}): Promise<CallRuntimeConfig> {
  const [workspace, keys, project, adForm, enquiry] = await Promise.all([
    prisma.workspace.findUniqueOrThrow({ where: { id: params.workspaceId } }),
    loadWorkspaceKeys(params.workspaceId, {
      knownConfigVersion: params.expectedConfigVersion,
    }),
    prisma.project.findUniqueOrThrow({ where: { id: params.projectId } }),
    params.adFormMappingId
      ? prisma.adFormMapping.findUnique({ where: { id: params.adFormMappingId } })
      : null,
    prisma.enquiry.findUniqueOrThrow({
      where: { id: params.enquiryId },
      include: { contact: true },
    }),
  ]);

  const effective = resolveEffectiveCallConfig({
    env: process.env,
    workspace,
    project,
    adForm,
  });

  return {
    configVersion: workspace.configVersion,
    workspace: {
      id: workspace.id,
      name: workspace.name,
      accentColor: workspace.accentColor,
      logoUrl: workspace.logoUrl,
      isDialingPaused: workspace.isDialingPaused,
      maxDailyCalls: workspace.maxDailyCalls,
      maxDailyCallMinutes: workspace.maxDailyCallMinutes,
      maxConcurrentCalls: workspace.maxConcurrentCalls,
      callingStartMin: workspace.callingStartMin,
      callingEndMin: workspace.callingEndMin,
      maxCallDurationSec: workspace.maxCallDurationSec,
      ratePerMinuteInr: workspace.ratePerMinuteInr,
      defaultAgentName: workspace.defaultAgentName,
      defaultLanguage: workspace.defaultLanguage,
      defaultVoiceId: workspace.defaultVoiceId,
      ownerAlertEmail: workspace.ownerAlertEmail,
      ownerTelegramChatId: workspace.ownerTelegramChatId,
    },
    project: {
      id: project.id,
      name: project.name,
      slug: project.slug,
      isDefaultFallback: project.isDefaultFallback,
      knowledgeVersion: project.knowledgeVersion,
      location: project.location,
      reraId: project.reraId,
      minPriceLakhs: project.minPriceLakhs,
      maxPriceLakhs: project.maxPriceLakhs,
      priceDisplayText: project.priceDisplayText,
      bhkConfigs: project.bhkConfigs,
      amenities: project.amenities,
      brochureUrl: project.brochureUrl,
      mapsUrl: project.mapsUrl,
      pronunciationDictId: project.pronunciationDictId,
      systemPromptExtra: project.systemPromptExtra,
      salesRepEmail: project.salesRepEmail,
      salesRepTelegramId: project.salesRepTelegramId,
    },
    adForm: adForm
      ? {
          id: adForm.id,
          metaFormId: adForm.metaFormId,
          campaignName: adForm.campaignName,
          openingHook: adForm.openingHook,
        }
      : null,
    enquiry: {
      id: enquiry.id,
      source: enquiry.source,
      status: enquiry.status,
      score: enquiry.score,
      tier: enquiry.tier || enquiry.heat,
      heat: enquiry.heat,
      bhk: enquiry.bhk,
      budget: enquiry.budget,
      purpose: enquiry.purpose,
      visitSlot: enquiry.visitSlot,
      brochureSent: enquiry.brochureSent,
    },
    contact: {
      id: enquiry.contact.id,
      name: enquiry.contact.name || "Sir",
      phoneE164: enquiry.contact.phoneE164,
      optedOut: enquiry.contact.optedOut,
    },
    ...effective,
    keys,
  };
}
