import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { scoreLead } from "@/lib/domain/lead-scoring";
import { getServerSession } from "@/lib/auth/session";

const patchSchema = z.object({
  status: z.enum(["NEW", "QUALIFIED", "VISIT_BOOKED", "NOT_INTERESTED"]).optional(),
  bhk: z.string().trim().max(40).nullable().optional(),
  budget: z.string().trim().max(60).nullable().optional(),
  purpose: z.enum(["self_use", "investment", "unknown"]).nullable().optional(),
  visitSlot: z.string().trim().max(80).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  brochureSent: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.lead.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const nextStatus = parsed.data.status ?? existing.status;
    const nextBhk = parsed.data.bhk !== undefined ? parsed.data.bhk : existing.bhk;
    const nextBudget = parsed.data.budget !== undefined ? parsed.data.budget : existing.budget;
    const nextPurpose =
      parsed.data.purpose !== undefined ? parsed.data.purpose : existing.purpose;
    const nextVisitSlot =
      parsed.data.visitSlot !== undefined ? parsed.data.visitSlot : existing.visitSlot;
    const nextBrochureSent =
      parsed.data.brochureSent !== undefined
        ? parsed.data.brochureSent
        : existing.brochureSent;

    const scored = scoreLead({
      status: nextStatus,
      bhk: nextBhk,
      budget: nextBudget,
      purpose: nextPurpose,
      visitSlot: nextVisitSlot,
      brochureSent: nextBrochureSent,
    });

    const lead = await prisma.lead.update({
      where: { id },
      data: {
        status: nextStatus,
        bhk: nextBhk,
        budget: nextBudget,
        purpose: nextPurpose,
        visitSlot: nextVisitSlot,
        brochureSent: nextBrochureSent,
        notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
        score: scored.score,
        heat: scored.heat,
      },
    });

    return NextResponse.json({ ok: true, lead });
  } catch (err) {
    console.error("[PATCH /api/leads/[id]] Error:", err);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    await prisma.lead.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/leads/[id]] Error:", err);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
