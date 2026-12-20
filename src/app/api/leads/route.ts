import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { pickBestLead } from "@/lib/domain/lead-scoring";
import { getServerSession } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const heat = req.nextUrl.searchParams.get("heat");
    const status = req.nextUrl.searchParams.get("status");

    const [allLeads, calls, usageAgg] = await Promise.all([
      prisma.lead.findMany({
        orderBy: [{ score: "desc" }, { createdAt: "desc" }],
        take: 200,
        include: {
          calls: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
      prisma.call.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      prisma.usageRecord.aggregate({
        _sum: { minutes: true, amountInr: true },
      }),
    ]);

    const filteredLeads = allLeads.filter((lead) => {
      if (heat && heat !== "ALL" && lead.heat !== heat) return false;
      if (status && status !== "ALL" && lead.status !== status) return false;
      return true;
    });

    const bestLead = pickBestLead(allLeads);
    const totalCalls = calls.length;
    const aiCalls = calls.filter(
      (c) => c.direction === "OUTBOUND_SIP" || c.direction === "INBOUND_SIP"
    ).length;
    const demoCalls = calls.filter((c) => c.direction === "WEB_DEMO").length;
    const hotLeads = allLeads.filter((l) => l.heat === "HOT").length;
    const visitsBooked = allLeads.filter((l) => l.status === "VISIT_BOOKED").length;
    const avgDurationSec =
      totalCalls > 0
        ? Math.round(calls.reduce((sum, c) => sum + c.durationSec, 0) / totalCalls)
        : 0;

    return NextResponse.json({
      analytics: {
        totalLeads: allLeads.length,
        totalCalls,
        aiCalls,
        demoCalls,
        hotLeads,
        visitsBooked,
        avgDurationSec,
        totalMinutes: Number((usageAgg._sum.minutes ?? 0).toFixed(2)),
        totalUsageInr: Number((usageAgg._sum.amountInr ?? 0).toFixed(2)),
      },
      bestLead,
      leads: filteredLeads,
    });
  } catch (err) {
    console.error("[GET /api/leads] Error:", err);
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}
