import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";

const patchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  location: z.string().trim().min(2).max(200).optional(),
  reraId: z.string().trim().max(120).nullable().optional(),
  minPriceLakhs: z.number().int().min(1).max(100000).nullable().optional(),
  maxPriceLakhs: z.number().int().min(1).max(100000).nullable().optional(),
  priceDisplayText: z.string().trim().max(240).nullable().optional(),
  bhkConfigs: z.array(z.string().trim().min(1).max(40)).optional(),
  amenities: z.string().trim().max(1000).nullable().optional(),
  brochureUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  mapsUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  agentNameOverride: z.string().trim().max(50).nullable().optional(),
  languageOverride: z.enum(["hinglish", "hindi", "english"]).nullable().optional().or(z.literal("")),
  voiceIdOverride: z.string().trim().max(50).nullable().optional(),
  pronunciationDictId: z.string().trim().max(80).nullable().optional(),
  systemPromptExtra: z.string().trim().max(1500).nullable().optional(),
  salesRepEmail: z.string().trim().email().nullable().optional().or(z.literal("")),
  salesRepTelegramId: z.string().trim().max(80).nullable().optional(),
  isActive: z.boolean().optional(),
  isDefaultFallback: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.isDefaultFallback) {
    await prisma.project.updateMany({
      where: { workspaceId: DEFAULT_WORKSPACE_ID },
      data: { isDefaultFallback: false },
    });
  }

  const project = await prisma.project.update({
    where: { id },
    data: {
      ...d,
      brochureUrl: d.brochureUrl === "" ? null : d.brochureUrl,
      mapsUrl: d.mapsUrl === "" ? null : d.mapsUrl,
      languageOverride: d.languageOverride === "" ? null : d.languageOverride,
      salesRepEmail: d.salesRepEmail === "" ? null : d.salesRepEmail,
    },
  });

  return NextResponse.json({ ok: true, project });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
