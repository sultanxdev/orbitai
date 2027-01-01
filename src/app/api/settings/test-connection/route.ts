import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { decryptSecret } from "@/lib/security/crypto";
import { recordCredentialHealth, testProviderConnection } from "@/lib/voice/failover";

const testSchema = z.object({
  provider: z.enum([
    "google_ai",
    "openrouter",
    "groq",
    "openai",
    "custom_llm",
    "sarvam",
    "msg91",
    "fast2sms",
    "resend",
    "telegram",
  ]),
  slot: z.enum(["primary", "secondary", "tertiary"]),
  apiKey: z.string().trim().optional(),
  baseUrl: z.string().trim().optional(),
  model: z.string().trim().optional(),
  extraConfig: z.record(z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = testSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid connection test payload." },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const stored = await prisma.providerCredential.findUnique({
    where: {
      workspaceId_provider_slot: {
        workspaceId: DEFAULT_WORKSPACE_ID,
        provider: d.provider,
        slot: d.slot,
      },
    },
  });

  let apiKey = d.apiKey?.trim() || "";
  if (!apiKey && stored?.apiKeyEncrypted) {
    try {
      apiKey = decryptSecret(stored.apiKeyEncrypted) || "";
    } catch (err) {
      return NextResponse.json(
        {
          ok: false,
          latencyMs: 0,
          message: err instanceof Error ? err.message : "Failed to decrypt stored key",
        },
        { status: 500 }
      );
    }
  }

  if (!apiKey) {
    return NextResponse.json(
      { ok: false, latencyMs: 0, message: "Paste an API key or save one first." },
      { status: 400 }
    );
  }

  const storedExtra =
    stored?.extraConfigJson && typeof stored.extraConfigJson === "object"
      ? (stored.extraConfigJson as Record<string, unknown>)
      : null;

  const result = await testProviderConnection({
    provider: d.provider,
    apiKey,
    baseUrl: d.baseUrl?.trim() || stored?.baseUrl || undefined,
    model: d.model?.trim() || stored?.model || undefined,
    extraConfig: d.extraConfig ?? storedExtra,
  });

  if (stored?.id) {
    await recordCredentialHealth({
      credentialId: stored.id,
      status: result.ok ? "ok" : "error",
      error: result.ok ? null : result.message,
    });
  }

  return NextResponse.json(result);
}
