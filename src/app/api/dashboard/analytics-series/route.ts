import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";

function toIstDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function toIstHour(date: Date): number {
  const part = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  })
    .formatToParts(date)
    .find((p) => p.type === "hour")?.value;
  const h = Number(part ?? "0");
  return h === 24 ? 0 : h;
}

function formatShortDay(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  })
    .format(date)
    .toUpperCase();
}

function normalizeSourceBucket(raw: string | null | undefined): string {
  const s = (raw || "").toLowerCase();
  if (s.includes("meta") || s.includes("facebook") || s.includes("instagram")) {
    return "Meta Ads";
  }
  if (s.includes("google")) {
    return "Google Ads";
  }
  if (s.includes("web") || s.includes("site") || s.includes("form")) {
    return "Website";
  }
  return "Other";
}

export async function GET(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawDays = Number(req.nextUrl.searchParams.get("days") || "7");
  const days = rawDays === 30 ? 30 : rawDays === 14 ? 14 : 7;
  const sourceFilter = (req.nextUrl.searchParams.get("source") || "ALL").trim();

  const now = new Date();
  const currentStart = new Date(now.getTime() - days * 86_400_000);
  const prevStart = new Date(now.getTime() - days * 2 * 86_400_000);

  try {
    const [legacyLeads, enquiries, calls] = await Promise.all([
      prisma.lead
        .findMany({
          where: { createdAt: { gte: prevStart } },
          select: { createdAt: true, source: true },
        })
        .catch(() => []),
      prisma.enquiry
        .findMany({
          where: { workspaceId: DEFAULT_WORKSPACE_ID, createdAt: { gte: prevStart } },
          select: { createdAt: true, source: true },
        })
        .catch(() => []),
      prisma.call
        .findMany({
          where: { createdAt: { gte: prevStart } },
          select: { createdAt: true },
        })
        .catch(() => []),
    ]);

    // Prefer Enquiry rows if any exist in the workspace; otherwise fall back to legacy Lead rows
    const combinedLeads = enquiries.length > 0 ? enquiries : legacyLeads;
    const filteredLeads =
      sourceFilter === "ALL"
        ? combinedLeads
        : combinedLeads.filter((l) => normalizeSourceBucket(l.source) === sourceFilter);

    const dayKeys: string[] = [];
    const dayLabels: string[] = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const d = new Date(now.getTime() - i * 86_400_000);
      dayKeys.push(toIstDateKey(d));
      dayLabels.push(formatShortDay(d));
    }

    const prevKeyMap = new Map<string, number>();
    for (let i = days - 1; i >= 0; i -= 1) {
      const prevDay = new Date(now.getTime() - (i + days) * 86_400_000);
      prevKeyMap.set(toIstDateKey(prevDay), days - 1 - i);
    }

    const currentCounts = new Array<number>(days).fill(0);
    const prevCounts = new Array<number>(days).fill(0);
    const callCounts = new Array<number>(days).fill(0);

    const sourceTotals: Record<string, number> = {
      "Meta Ads": 0,
      "Google Ads": 0,
      Website: 0,
      Other: 0,
    };

    for (const item of filteredLeads) {
      if (item.createdAt >= currentStart) {
        const idx = dayKeys.indexOf(toIstDateKey(item.createdAt));
        if (idx >= 0) currentCounts[idx] += 1;
      } else {
        const idx = prevKeyMap.get(toIstDateKey(item.createdAt));
        if (idx !== undefined) prevCounts[idx] += 1;
      }
    }

    // Source breakdown always reflects unfiltered enquiries inside current window
    for (const item of combinedLeads) {
      if (item.createdAt >= currentStart) {
        sourceTotals[normalizeSourceBucket(item.source)] += 1;
      }
    }

    // Hourly call buckets across the 12-hour IST TRAI window (09:00–20:00)
    const hourlyMap = new Map<number, number>();
    for (let h = 9; h <= 20; h += 1) hourlyMap.set(h, 0);

    for (const call of calls) {
      if (call.createdAt >= currentStart) {
        const idx = dayKeys.indexOf(toIstDateKey(call.createdAt));
        if (idx >= 0) callCounts[idx] += 1;

        const hr = toIstHour(call.createdAt);
        const clamped = Math.min(20, Math.max(9, hr));
        hourlyMap.set(clamped, (hourlyMap.get(clamped) ?? 0) + 1);
      }
    }

    const totalCurrent = currentCounts.reduce((a, b) => a + b, 0);
    const totalPrev = prevCounts.reduce((a, b) => a + b, 0);
    const totalCallsCurrent = callCounts.reduce((a, b) => a + b, 0);
    const deltaPct =
      totalPrev === 0
        ? totalCurrent > 0
          ? 100
          : 0
        : Math.round(((totalCurrent - totalPrev) / totalPrev) * 100);

    const totalSources = Object.values(sourceTotals).reduce((a, b) => a + b, 0);
    const sources = Object.entries(sourceTotals)
      .map(([label, count]) => ({
        label,
        count,
        pct: totalSources > 0 ? Math.round((count / totalSources) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const hourlyCalls = Array.from(hourlyMap.entries()).map(([hour, count]) => ({
      hour,
      label: String(hour).padStart(2, "0"),
      count,
    }));

    const series = dayLabels.map((label, i) => ({
      label,
      leads: currentCounts[i],
      previous: prevCounts[i],
      calls: callCounts[i],
    }));

    return NextResponse.json({
      days,
      rangeLabel: `${dayLabels[0]} – ${dayLabels[dayLabels.length - 1]} (IST)`,
      totalCurrent,
      totalPrev,
      totalCallsCurrent,
      deltaPct,
      totalSources,
      series,
      sources,
      hourlyCalls,
    });
  } catch (err) {
    console.error("[GET /api/dashboard/analytics-series] Error:", err);
    return NextResponse.json({ error: "Failed to load analytics series" }, { status: 500 });
  }
}
