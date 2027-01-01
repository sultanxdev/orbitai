import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const createFormSchema = z.object({
  projectId: z.string().min(1),
  metaPageId: z.string().trim().min(1).max(100),
  metaFormId: z.string().trim().min(1).max(100),
  campaignName: z.string().trim().min(2).max(160),
  openingHook: z.string().trim().max(400).optional().or(z.literal("")),
  autoDialEnabled: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = createFormSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid ad form payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const adForm = await prisma.adFormMapping.upsert({
      where: { metaFormId: d.metaFormId },
      update: {
        projectId: d.projectId,
        metaPageId: d.metaPageId,
        campaignName: d.campaignName,
        openingHook: d.openingHook || null,
        autoDialEnabled: d.autoDialEnabled ?? true,
        isActive: true,
      },
      create: {
        projectId: d.projectId,
        metaPageId: d.metaPageId,
        metaFormId: d.metaFormId,
        campaignName: d.campaignName,
        openingHook: d.openingHook || null,
        autoDialEnabled: d.autoDialEnabled ?? true,
        isActive: true,
      },
    });

    // Mark any matching UnmappedAdForm resolved automatically
    await prisma.unmappedAdForm.updateMany({
      where: { metaFormId: d.metaFormId },
      data: { resolved: true },
    });

    return NextResponse.json({ ok: true, adForm }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/ad-forms] Error:", err);
    return NextResponse.json({ error: "Failed to save ad form mapping" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "id query param required" }, { status: 400 });

  await prisma.adFormMapping.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
