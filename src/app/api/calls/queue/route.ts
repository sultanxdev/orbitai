import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";
import { enqueueScheduledCall } from "@/lib/voice/call-queue";

const enqueueSchema = z.object({
  leadId: z.string().min(1),
  reason: z
    .enum(["AFTER_HOURS", "NO_ANSWER", "BUSY", "MANUAL_RETRY"])
    .optional(),
  scheduledFor: z.string().datetime().optional(),
  maxAttempts: z.number().int().min(1).max(5).optional(),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [jobs, pendingCount, failedCount, completedCount] = await Promise.all([
    prisma.scheduledCall.findMany({
      orderBy: [{ status: "asc" }, { scheduledFor: "asc" }],
      take: 100,
      include: {
        lead: { select: { id: true, name: true, phone: true, heat: true, status: true } },
      },
    }),
    prisma.scheduledCall.count({ where: { status: "PENDING" } }),
    prisma.scheduledCall.count({ where: { status: "FAILED" } }),
    prisma.scheduledCall.count({ where: { status: "COMPLETED" } }),
  ]);

  return NextResponse.json({
    counts: {
      pending: pendingCount,
      failed: failedCount,
      completed: completedCount,
    },
    jobs,
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = enqueueSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid queue request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const lead = await prisma.lead.findUnique({ where: { id: parsed.data.leadId } });
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    if (lead.status === "NOT_INTERESTED") {
      return NextResponse.json(
        { error: "Cannot queue opted-out lead (NOT_INTERESTED)." },
        { status: 409 }
      );
    }

    const { job, deduplicated } = await enqueueScheduledCall({
      leadId: lead.id,
      reason: parsed.data.reason ?? "MANUAL_RETRY",
      scheduledFor: parsed.data.scheduledFor ? new Date(parsed.data.scheduledFor) : undefined,
      maxAttempts: parsed.data.maxAttempts,
    });

    return NextResponse.json(
      { ok: true, deduplicated, job },
      { status: deduplicated ? 200 : 201 }
    );
  } catch (err) {
    console.error("[POST /api/calls/queue] Error:", err);
    return NextResponse.json({ error: "Failed to enqueue call" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "Query param id is required" }, { status: 400 });

  const updated = await prisma.scheduledCall.updateMany({
    where: { id, status: "PENDING" },
    data: { status: "CANCELLED", lastError: "Cancelled by owner." },
  });

  if (updated.count === 0) {
    return NextResponse.json({ error: "Pending scheduled call not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
