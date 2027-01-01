import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { scoreLead } from "@/lib/domain/lead-scoring";
import { normalizeIndianPhone } from "@/lib/domain/time-guard";
import { getServerSession } from "@/lib/auth/session";

const createLeadSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(8).max(20),
  bhk: z.string().trim().max(40).optional(),
  budget: z.string().trim().max(60).optional(),
  purpose: z.enum(["self_use", "investment", "unknown"]).optional(),
  visitSlot: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(500).optional(),
  source: z.enum(["manual", "website", "meta_lead_ad", "demo"]).optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const heat = req.nextUrl.searchParams.get("heat");
    const status = req.nextUrl.searchParams.get("status");

    const where: { heat?: string; status?: string } = {};
    if (heat && heat !== "ALL") where.heat = heat;
    if (status && status !== "ALL") where.status = status;

    const [
      filteredLeads,
      bestLead,
      totalLeads,
      hotLeads,
      visitsBooked,
      totalCalls,
      aiCalls,
      demoCalls,
      callAgg,
      usageAgg,
    ] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: [{ score: "desc" }, { createdAt: "desc" }],
        take: 200,
        include: {
          calls: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: {
              toolLogs: {
                orderBy: { createdAt: "asc" },
                select: {
                  id: true,
                  toolName: true,
                  durationMs: true,
                  ok: true,
                  errorText: true,
                },
              },
            },
          },
        },
      }),
      prisma.lead.findFirst({
        where: { status: { not: "NOT_INTERESTED" } },
        orderBy: [{ score: "desc" }, { createdAt: "desc" }],
        include: {
          calls: {
            orderBy: { createdAt: "desc" },
            take: 1,
            include: {
              toolLogs: {
                orderBy: { createdAt: "asc" },
                select: {
                  id: true,
                  toolName: true,
                  durationMs: true,
                  ok: true,
                  errorText: true,
                },
              },
            },
          },
        },
      }),
      prisma.lead.count(),
      prisma.lead.count({ where: { heat: "HOT" } }),
      prisma.lead.count({ where: { status: "VISIT_BOOKED" } }),
      prisma.call.count(),
      prisma.call.count({
        where: { direction: { in: ["OUTBOUND_SIP", "INBOUND_SIP"] } },
      }),
      prisma.call.count({ where: { direction: "WEB_DEMO" } }),
      prisma.call.aggregate({ _avg: { durationSec: true } }),
      prisma.usageRecord.aggregate({
        _sum: { minutes: true, amountInr: true },
      }),
    ]);

    const avgDurationSec = Math.round(callAgg._avg.durationSec ?? 0);

    return NextResponse.json({
      analytics: {
        totalLeads,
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

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const parsed = createLeadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid lead payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const phone = normalizeIndianPhone(parsed.data.phone);
    if (!phone) {
      return NextResponse.json(
        { error: "Enter a valid Indian 10-digit or +91 mobile number." },
        { status: 400 }
      );
    }

    const status = parsed.data.visitSlot
      ? "VISIT_BOOKED"
      : parsed.data.bhk || parsed.data.budget
        ? "QUALIFIED"
        : "NEW";

    const scored = scoreLead({
      status,
      bhk: parsed.data.bhk,
      budget: parsed.data.budget,
      purpose: parsed.data.purpose,
      visitSlot: parsed.data.visitSlot,
      brochureSent: false,
    });

    const lead = await prisma.lead.create({
      data: {
        name: parsed.data.name,
        phone,
        source: parsed.data.source ?? "manual",
        bhk: parsed.data.bhk || null,
        budget: parsed.data.budget || null,
        purpose: parsed.data.purpose || null,
        visitSlot: parsed.data.visitSlot || null,
        notes: parsed.data.notes || null,
        status,
        score: scored.score,
        heat: scored.heat,
      },
    });

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/leads] Error:", err);
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 });
  }
}
