import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";

const replaySchema = z.object({
  eventId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = replaySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "eventId is required" }, { status: 400 });
  }

  const existing = await prisma.webhookEvent.findUnique({
    where: { id: parsed.data.eventId },
    select: { id: true, metaLeadgenId: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "WebhookEvent not found" }, { status: 404 });
  }

  const updated = await prisma.webhookEvent.update({
    where: { id: existing.id },
    data: {
      status: "PENDING",
      attempts: 0,
      error: null,
      errorMessage: null,
      processedAt: null,
    },
    select: { id: true, status: true },
  });

  logger.info("WebhookEvent queued for replay", { webhookEventId: updated.id });
  return NextResponse.json({ ok: true, event: updated });
}
