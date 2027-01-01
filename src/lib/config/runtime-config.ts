import { prisma } from "@/lib/db/prisma";
import { decryptSecret } from "@/lib/security/crypto";

export const DEFAULT_WORKSPACE_ID = "default";

export interface ResolvedKeyPair {
  primary: string | null;
  secondary: string | null;
  model?: string;
  baseUrl?: string;
  meta: Record<string, unknown> | null;
}

export interface ResolvedWorkspaceKeys {
  openai: ResolvedKeyPair;
  customLlm: ResolvedKeyPair;
  sarvam: ResolvedKeyPair;
  livekit: ResolvedKeyPair;
  whatsapp: ResolvedKeyPair;
  resend: ResolvedKeyPair;
  telegram: ResolvedKeyPair;
}

export interface CallRuntimeConfig {
  workspace: {
    id: string;
    name: string;
    isDialingPaused: boolean;
    maxDailyCalls: number;
    callingStartMin: number;
    callingEndMin: number;
    maxCallDurationSec: number;
    ratePerMinuteInr: number;
    defaultAgentName: string;
    defaultLanguage: string;
    defaultVoiceId: string;
    ownerAlertEmail: string | null;
    ownerTelegramChatId: string | null;
    ownerWhatsAppNumber: string | null;
  };
  project: {
    id: string;
    name: string;
    slug: string;
    isDefaultFallback: boolean;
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
  keys: ResolvedKeyPairMap;
}

type ResolvedKeyPairMap = ResolvedWorkspaceKeys;

const CACHE_TTL_MS = 30_000;
const workspaceCredCache = new Map<
  string,
  { expiresAt: number; keys: ResolvedWorkspaceKeys }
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

export async function loadWorkspaceKeys(
  workspaceId: string = DEFAULT_WORKSPACE_ID
): Promise<ResolvedWorkspaceKeys> {
  const cached = workspaceCredCache.get(workspaceId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.keys;
  }

  const creds = await prisma.providerCredential
    .findMany({ where: { workspaceId, isActive: true } })
    .catch(() => []);

  const safeDecrypt = (val: string | null | undefined): string | null => {
    if (!val) return null;
    try {
      return decryptSecret(val);
    } catch (err) {
      console.warn("[runtime-config] Failed to decrypt credential:", err);
      return null;
    }
  };

  const pick = (provider: string, envFallback?: string): ResolvedKeyPair => {
    const primary = creds.find((c) => c.provider === provider && c.slot === "primary");
    const secondary = creds.find((c) => c.provider === provider && c.slot === "secondary");
    return {
      primary: safeDecrypt(primary?.apiKeyEncrypted) || envFallback?.trim() || null,
      secondary: safeDecrypt(secondary?.apiKeyEncrypted) || null,
      model: primary?.model ?? secondary?.model ?? undefined,
      baseUrl: primary?.baseUrl ?? secondary?.baseUrl ?? undefined,
      meta:
        (primary?.metaJson && typeof primary.metaJson === "object"
          ? (primary.metaJson as Record<string, unknown>)
          : null) ??
        (secondary?.metaJson && typeof secondary.metaJson === "object"
          ? (secondary.metaJson as Record<string, unknown>)
          : null),
    };
  };

  const keys: ResolvedWorkspaceKeys = {
    openai: pick("openai", process.env.OPENAI_API_KEY),
    customLlm: pick(
      "custom_llm",
      process.env.LLM_BASE_URL ? process.env.OPENAI_API_KEY || process.env.SARVAM_API_KEY : undefined
    ),
    sarvam: pick("sarvam", process.env.SARVAM_API_KEY),
    livekit: pick("livekit", process.env.LIVEKIT_API_SECRET),
    whatsapp: pick("whatsapp", process.env.WHATSAPP_ACCESS_TOKEN),
    resend: pick("resend", process.env.RESEND_API_KEY),
    telegram: pick("telegram", process.env.TELEGRAM_BOT_TOKEN),
  };

  workspaceCredCache.set(workspaceId, { expiresAt: Date.now() + CACHE_TTL_MS, keys });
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
}): Promise<CallRuntimeConfig> {
  const [workspace, keys, project, adForm, enquiry] = await Promise.all([
    prisma.workspace.findUniqueOrThrow({ where: { id: params.workspaceId } }),
    loadWorkspaceKeys(params.workspaceId),
    prisma.project.findUniqueOrThrow({ where: { id: params.projectId } }),
    params.adFormMappingId
      ? prisma.adFormMapping.findUnique({ where: { id: params.adFormMappingId } })
      : null,
    prisma.enquiry.findUniqueOrThrow({
      where: { id: params.enquiryId },
      include: { contact: true },
    }),
  ]);

  const effectiveLanguage = project.languageOverride || workspace.defaultLanguage || "hinglish";
  const openingHook =
    adForm?.openingHook?.trim() ||
    (project.isDefaultFallback
      ? "Aapne abhi hamare property ad par enquiry ki thi."
      : `Aapne abhi ${project.name} ke liye enquiry ki thi.`);

  return {
    workspace: {
      id: workspace.id,
      name: workspace.name,
      isDialingPaused: workspace.isDialingPaused,
      maxDailyCalls: workspace.maxDailyCalls,
      callingStartMin: workspace.callingStartMin,
      callingEndMin: workspace.callingEndMin,
      maxCallDurationSec: workspace.maxCallDurationSec,
      ratePerMinuteInr: workspace.ratePerMinuteInr,
      defaultAgentName: workspace.defaultAgentName,
      defaultLanguage: workspace.defaultLanguage,
      defaultVoiceId: workspace.defaultVoiceId,
      ownerAlertEmail: workspace.ownerAlertEmail,
      ownerTelegramChatId: workspace.ownerTelegramChatId,
      ownerWhatsAppNumber: workspace.ownerWhatsAppNumber,
    },
    project: {
      id: project.id,
      name: project.name,
      slug: project.slug,
      isDefaultFallback: project.isDefaultFallback,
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
    effectiveAgentName: project.agentNameOverride || workspace.defaultAgentName || "Riya",
    effectiveLanguage,
    effectiveLanguageCode: mapLanguageToSarvamCode(effectiveLanguage),
    effectiveVoiceId: project.voiceIdOverride || workspace.defaultVoiceId || "priya",
    openingHook,
    alertEmail: project.salesRepEmail || workspace.ownerAlertEmail,
    alertTelegramChatId: project.salesRepTelegramId || workspace.ownerTelegramChatId,
    keys,
  };
}
