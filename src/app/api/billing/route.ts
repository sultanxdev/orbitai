import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [profile, records, agg] = await Promise.all([
    prisma.companyProfile.findUnique({ where: { id: "default" } }),
    prisma.usageRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        minutes: true,
        amountInr: true,
        createdAt: true,
        call: {
          select: {
            roomName: true,
            direction: true,
            durationSec: true,
            lead: { select: { name: true, phone: true } },
          },
        },
      },
    }),
    prisma.usageRecord.aggregate({
      _sum: { minutes: true, amountInr: true },
      _count: { id: true },
    }),
  ]);

  return NextResponse.json({
    ratePerMinuteInr: profile?.ratePerMinuteInr ?? Number(process.env.PRICE_PER_MINUTE_INR || 4),
    totals: {
      callsTracked: agg._count.id,
      minutes: Number((agg._sum.minutes ?? 0).toFixed(2)),
      estimatedCostInr: Number((agg._sum.amountInr ?? 0).toFixed(2)),
    },
    records,
  });
}
