import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID, ensureDefaultWorkspace } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";

const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(80).optional(),
  location: z.string().trim().min(2).max(200),
  reraId: z.string().trim().max(120).optional().or(z.literal("")),
  minPriceLakhs: z.number().int().min(1).max(100000).nullable().optional(),
  maxPriceLakhs: z.number().int().min(1).max(100000).nullable().optional(),
  priceDisplayText: z.string().trim().max(240).optional().or(z.literal("")),
  bhkConfigs: z.array(z.string().trim().min(1).max(40)).optional(),
  amenities: z.string().trim().max(1000).optional().or(z.literal("")),
  brochureUrl: z.string().trim().url().optional().or(z.literal("")),
  mapsUrl: z.string().trim().url().optional().or(z.literal("")),
  agentNameOverride: z.string().trim().max(50).optional().or(z.literal("")),
  languageOverride: z.enum(["hinglish", "hindi", "english"]).optional().or(z.literal("")),
  voiceIdOverride: z.string().trim().max(50).optional().or(z.literal("")),
  pronunciationDictId: z.string().trim().max(80).optional().or(z.literal("")),
  systemPromptExtra: z.string().trim().max(1500).optional().or(z.literal("")),
  salesRepEmail: z.string().trim().email().optional().or(z.literal("")),
  salesRepTelegramId: z.string().trim().max(80).optional().or(z.literal("")),
  isDefaultFallback: z.boolean().optional(),
});

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureDefaultWorkspace();
  const [projects, unmappedForms] = await Promise.all([
    prisma.project.findMany({
      where: { workspaceId: DEFAULT_WORKSPACE_ID },
      orderBy: [{ isDefaultFallback: "desc" }, { createdAt: "desc" }],
      include: {
        adForms: { orderBy: { createdAt: "desc" } },
        _count: { select: { enquiries: true } },
      },
    }),
    prisma.unmappedAdForm.findMany({
      where: { workspaceId: DEFAULT_WORKSPACE_ID, resolved: false },
      orderBy: { lastSeenAt: "desc" },
      take: 25,
    }),
  ]);

  return NextResponse.json({ projects, unmappedForms });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = createProjectSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await ensureDefaultWorkspace();
    const d = parsed.data;
    const slug = slugify(d.slug || d.name) || `project-${Date.now()}`;

    if (d.isDefaultFallback) {
      await prisma.project.updateMany({
        where: { workspaceId: DEFAULT_WORKSPACE_ID },
        data: { isDefaultFallback: false },
      });
    }

    const project = await prisma.project.create({
      data: {
        workspaceId: DEFAULT_WORKSPACE_ID,
        name: d.name,
        slug,
        location: d.location,
        reraId: d.reraId || null,
        minPriceLakhs: d.minPriceLakhs ?? null,
        maxPriceLakhs: d.maxPriceLakhs ?? null,
        priceDisplayText: d.priceDisplayText || null,
        bhkConfigs: d.bhkConfigs ?? ["2 BHK", "3 BHK"],
        amenities: d.amenities || null,
        brochureUrl: d.brochureUrl || null,
        mapsUrl: d.mapsUrl || null,
        agentNameOverride: d.agentNameOverride || null,
        languageOverride: d.languageOverride || null,
        voiceIdOverride: d.voiceIdOverride || null,
        pronunciationDictId: d.pronunciationDictId || null,
        systemPromptExtra: d.systemPromptExtra || null,
        salesRepEmail: d.salesRepEmail || null,
        salesRepTelegramId: d.salesRepTelegramId || null,
        isDefaultFallback: Boolean(d.isDefaultFallback),
      },
      include: { adForms: true, _count: { select: { enquiries: true } } },
    });

    return NextResponse.json({ ok: true, project }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/projects] Error:", err);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
