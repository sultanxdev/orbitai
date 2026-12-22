import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { reportCallUsageToDodo } from "@/lib/billing/dodo";
import { getServerSession } from "@/lib/auth/session";

export async function POST() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [profile, pending] = await Promise.all([
      prisma.companyProfile.findUnique({ where: { id: "default" } }),
      prisma.usageRecord.findMany({
        where: { reportedToDodo: false },
        orderBy: { createdAt: "asc" },
        take: 50,
        include: {
          call: { select: { roomName: true, direction: true } },
        },
      }),
    ]);

    if (pending.length === 0) {
      return NextResponse.json({ ok: true, synced: 0, remaining: 0 });
    }

    let synced = 0;
    let firstReason: string | undefined;

    for (const record of pending) {
      const res = await reportCallUsageToDodo({
        eventId: record.dodoEventId,
        customerId: record.customerId ?? profile?.dodoCustomerId ?? null,
        minutes: record.minutes,
        roomName: record.call.roomName,
        direction: record.call.direction,
      });

      if (res.reported) {
        await prisma.usageRecord.update({
          where: { id: record.id },
          data: {
            reportedToDodo: true,
            customerId: record.customerId ?? profile?.dodoCustomerId ?? null,
          },
        });
        synced += 1;
      } else if (!firstReason && res.reason) {
        firstReason = res.reason;
      }
    }

    return NextResponse.json({
      ok: true,
      synced,
      remaining: pending.length - synced,
      reason: firstReason,
    });
  } catch (err) {
    console.error("[POST /api/billing/retry] Error:", err);
    return NextResponse.json({ error: "Failed to retry usage sync" }, { status: 500 });
  }
}
