import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import {
  bumpWorkspaceConfigVersion,
  DEFAULT_WORKSPACE_ID,
  ensureDefaultWorkspace,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { encryptSecret, isEncryptionEnabled } from "@/lib/security/crypto";

const credentialItemSchema = z.object({
  role: z.enum(["LLM_VOICE", "LLM_VISION", "EMBEDDING", "RERANKER", "STT", "TTS"]),
  slot: z.enum(["PRIMARY", "SECONDARY", "TERTIARY"]),
  provider: z.string().trim().min(1).max(80),
  apiKey: z.string().trim().max(600).optional(),
  clearKey: z.boolean().optional(),
  baseUrl: z.string().trim().max(300).optional().or(z.literal("")),
  model: z.string().trim().max(160).optional().or(z.literal("")),
  extraConfigJson: z.record(z.unknown()).optional(),
  isActive: z.boolean().optional(),
});

const putSettingsSchema = z.object({
  workspace: z
    .object({
      name: z.string().trim().min(1).max(120),
      accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional(),
      logoUrl: z.string().trim().url().optional().or(z.literal("")),
      isDialingPaused: z.boolean().optional(),
      maxDailyCalls: z.number().int().min(1).max(5000).optional(),
      maxDailyCallMinutes: z.number().int().min(10).max(50000).optional(),
      maxConcurrentCalls: z.number().int().min(1).max(100).optional(),
      maxCallDurationSec: z.number().int().min(60).max(600).optional(),
      ratePerMinuteInr: z.number().min(0).max(500).optional(),
      defaultAgentName: z.string().trim().min(1).max(50).optional(),
      defaultLanguage: z.enum(["hinglish", "hindi", "english"]).optional(),
      defaultVoiceId: z.string().trim().min(1).max(60).optional(),
      ownerAlertEmail: z.string().trim().email().optional().or(z.literal("")),
      ownerTelegramChatId: z.string().trim().max(80).optional().or(z.literal("")),
    })
    .optional(),
  credentials: z.array(credentialItemSchema).optional(),
  meta: z
    .object({
      pageId: z.string().trim().max(80).optional().or(z.literal("")),
      verifyToken: z.string().trim().max(300).optional(),
      appSecret: z.string().trim().max(300).optional(),
      pageAccessToken: z.string().trim().max(600).optional(),
      autoDialEnabled: z.boolean().optional(),
      rotateWebhookKey: z.boolean().optional(),
    })
    .optional(),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await ensureDefaultWorkspace();
  const [credentials, metaConfig, recentWebhooks, knowledgeDocCount] = await Promise.all([
    prisma.providerCredential.findMany({
      where: { workspaceId: workspace.id },
      orderBy: [{ role: "asc" }, { slot: "asc" }],
    }),
    prisma.metaConfig.findUnique({ where: { workspaceId: workspace.id } }),
    prisma.webhookEvent.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        source: true,
        metaLeadgenId: true,
        metaFormId: true,
        externalEventId: true,
        status: true,
        callbackLatencySec: true,
        attempts: true,
        error: true,
        errorMessage: true,
        createdAt: true,
      },
    }),
    prisma.knowledgeDocument.count({
      where: { project: { workspaceId: workspace.id } },
    }),
  ]);

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "") ||
    "https://orbitai.sultanx.dev";

  return NextResponse.json({
    encryptionEnabled: isEncryptionEnabled(),
    webhookUrl: `${baseUrl}/api/webhooks/meta`,
    knowledgeDocCount,
    workspace,
    credentials: credentials.map((c) => ({
      id: c.id,
      role: c.role,
      slot: c.slot,
      provider: c.provider,
      hasKey: Boolean(c.apiKeyEncrypted),
      baseUrl: c.baseUrl ?? "",
      model: c.model ?? "",
      extraConfigJson: c.extraConfigJson ?? null,
      isActive: c.isActive,
      lastHealthStatus: c.lastHealthStatus,
      lastError: c.lastError,
      lastCheckedAt: c.lastCheckedAt,
    })),
    meta: {
      pageId: metaConfig?.pageId ?? "",
      hasVerifyToken: Boolean(metaConfig?.verifyTokenEncrypted),
      hasAppSecret: Boolean(metaConfig?.appSecretEncrypted),
      hasPageAccessToken: Boolean(metaConfig?.pageAccessTokenEncrypted),
      webhookApiKey: metaConfig?.webhookApiKey ?? null,
      autoDialEnabled: metaConfig?.autoDialEnabled ?? true,
    },
    recentWebhooks,
  });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = putSettingsSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await ensureDefaultWorkspace();

    if (parsed.data.workspace) {
      const w = parsed.data.workspace;
      await prisma.workspace.update({
        where: { id: DEFAULT_WORKSPACE_ID },
        data: {
          name: w.name,
          accentColor: w.accentColor,
          logoUrl: w.logoUrl === "" ? null : w.logoUrl,
          isDialingPaused: w.isDialingPaused,
          maxDailyCalls: w.maxDailyCalls,
          maxDailyCallMinutes: w.maxDailyCallMinutes,
          maxConcurrentCalls: w.maxConcurrentCalls,
          maxCallDurationSec: w.maxCallDurationSec,
          ratePerMinuteInr: w.ratePerMinuteInr,
          defaultAgentName: w.defaultAgentName,
          defaultLanguage: w.defaultLanguage,
          defaultVoiceId: w.defaultVoiceId,
          ownerAlertEmail: w.ownerAlertEmail === "" ? null : w.ownerAlertEmail,
          ownerTelegramChatId:
            w.ownerTelegramChatId === "" ? null : w.ownerTelegramChatId,
        },
      });
    }

    if (parsed.data.credentials && parsed.data.credentials.length > 0) {
      for (const cred of parsed.data.credentials) {
        const existing = await prisma.providerCredential.findUnique({
          where: {
            workspaceId_role_slot: {
              workspaceId: DEFAULT_WORKSPACE_ID,
              role: cred.role,
              slot: cred.slot,
            },
          },
        });

        const nextEncrypted = cred.clearKey
          ? null
          : cred.apiKey && cred.apiKey.length > 0
            ? encryptSecret(cred.apiKey)
            : existing?.apiKeyEncrypted ?? null;

        await prisma.providerCredential.upsert({
          where: {
            workspaceId_role_slot: {
              workspaceId: DEFAULT_WORKSPACE_ID,
              role: cred.role,
              slot: cred.slot,
            },
          },
          update: {
            provider: cred.provider,
            apiKeyEncrypted: nextEncrypted,
            baseUrl: cred.baseUrl === "" ? null : cred.baseUrl ?? existing?.baseUrl,
            model: cred.model ?? existing?.model ?? "",
            extraConfigJson:
              cred.extraConfigJson !== undefined
                ? (cred.extraConfigJson as Prisma.InputJsonValue)
                : existing?.extraConfigJson ?? Prisma.JsonNull,
            isActive: cred.isActive ?? existing?.isActive ?? true,
          },
          create: {
            workspaceId: DEFAULT_WORKSPACE_ID,
            role: cred.role,
            slot: cred.slot,
            provider: cred.provider,
            apiKeyEncrypted: nextEncrypted,
            baseUrl: cred.baseUrl || null,
            model: cred.model || "",
            extraConfigJson:
              cred.extraConfigJson !== undefined
                ? (cred.extraConfigJson as Prisma.InputJsonValue)
                : Prisma.JsonNull,
            isActive: cred.isActive ?? true,
          },
        });
      }
    }

    if (parsed.data.meta) {
      const m = parsed.data.meta;
      const existing = await prisma.metaConfig.findUnique({
        where: { workspaceId: DEFAULT_WORKSPACE_ID },
      });

      const nextWebhookKey = m.rotateWebhookKey
        ? `orb_${randomBytes(20).toString("hex")}`
        : existing?.webhookApiKey ?? `orb_${randomBytes(20).toString("hex")}`;

      await prisma.metaConfig.upsert({
        where: { workspaceId: DEFAULT_WORKSPACE_ID },
        update: {
          pageId: m.pageId === "" ? null : m.pageId ?? existing?.pageId,
          verifyTokenEncrypted:
            m.verifyToken && m.verifyToken.length > 0
              ? encryptSecret(m.verifyToken)
              : existing?.verifyTokenEncrypted,
          appSecretEncrypted:
            m.appSecret && m.appSecret.length > 0
              ? encryptSecret(m.appSecret)
              : existing?.appSecretEncrypted,
          pageAccessTokenEncrypted:
            m.pageAccessToken && m.pageAccessToken.length > 0
              ? encryptSecret(m.pageAccessToken)
              : existing?.pageAccessTokenEncrypted,
          autoDialEnabled: m.autoDialEnabled ?? existing?.autoDialEnabled ?? true,
          webhookApiKey: nextWebhookKey,
        },
        create: {
          id: DEFAULT_WORKSPACE_ID,
          workspaceId: DEFAULT_WORKSPACE_ID,
          pageId: m.pageId || null,
          verifyTokenEncrypted: m.verifyToken ? encryptSecret(m.verifyToken) : null,
          appSecretEncrypted: m.appSecret ? encryptSecret(m.appSecret) : null,
          pageAccessTokenEncrypted: m.pageAccessToken
            ? encryptSecret(m.pageAccessToken)
            : null,
          autoDialEnabled: m.autoDialEnabled ?? true,
          webhookApiKey: nextWebhookKey,
        },
      });
    }

    const configVersion = await bumpWorkspaceConfigVersion(DEFAULT_WORKSPACE_ID);
    return NextResponse.json({ ok: true, configVersion });
  } catch (err) {
    console.error("[PUT /api/settings] Error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings" },
      { status: 500 }
    );
  }
}
