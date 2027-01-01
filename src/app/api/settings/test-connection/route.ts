import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { decryptSecret } from "@/lib/security/crypto";
import { testProviderConnection } from "@/lib/voice/failover";

const testSchema = z.object({
  provider: z.string().trim().min(1),
  slot: z.enum(["primary", "secondary", "tertiary", "PRIMARY", "SECONDARY", "TERTIARY"]),
  apiKey: z.string().trim().optional(),
  baseUrl: z.string().trim().optional(),
  model: z.string().trim().optional(),
  extraConfig: z.record(z.unknown()).optional(),
});

/** Legacy compatibility route kept for Notifications tab probes */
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
  const normalizedSlot = d.slot.toUpperCase() as "PRIMARY" | "SECONDARY" | "TERTIARY";

  const stored = await prisma.providerCredential.findFirst({
    where: {
      workspaceId: DEFAULT_WORKSPACE_ID,
      provider: d.provider,
      slot: normalizedSlot,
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
    await prisma.providerCredential
      .update({
        where: { id: stored.id },
        data: {
          lastHealthStatus: result.ok ? "OK" : "ERROR",
          lastError: result.ok ? null : result.message.slice(0, 300),
          lastCheckedAt: new Date(),
        },
      })
      .catch(() => null);
  }

  return NextResponse.json(result);
}
