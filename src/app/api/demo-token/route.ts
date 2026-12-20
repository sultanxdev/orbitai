import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { dispatchAgentAndCreateBrowserToken } from "@/lib/voice/livekit";

const schema = z.object({
  callerName: z.string().trim().max(80).optional(),
});

const ipHits = new Map<string, { count: number; resetAt: number }>();

function allowIp(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt <= now) {
    ipHits.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("cf-connecting-ip") ||
      "local";

    if (!allowIp(ip)) {
      return NextResponse.json(
        { error: "Rate limit reached (max 10 demo calls/hour)." },
        { status: 429 }
      );
    }

    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    const callerName = parsed.success && parsed.data.callerName
      ? parsed.data.callerName
      : "Property Buyer";

    const profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });

    const session = await dispatchAgentAndCreateBrowserToken({
      metadata: {
        leadName: callerName,
        leadPhone: "+910000000000",
        companyName: profile?.companyName || "Skyline Properties",
        projectName: profile?.projectName || "Emerald Enclave Phase 2",
        location: profile?.location || "Sohna Road, Gurgaon",
        priceRange: profile?.priceRange || "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
        configurations: profile?.configurations || "2 BHK, 3 BHK",
        amenities: profile?.amenities || "RERA approved, clubhouse, covered parking",
        brochureUrl: profile?.brochureUrl || "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
        mapsUrl: profile?.mapsUrl || "https://maps.google.com/?q=Sohna+Road+Gurgaon",
        agentName: profile?.agentName || "Riya",
        ownerAlertEmail: profile?.ownerAlertEmail,
        waPhoneId: profile?.waPhoneId,
        waToken: profile?.waToken,
        dodoCustomerId: profile?.dodoCustomerId,
        ratePerMinuteInr: profile?.ratePerMinuteInr ?? Number(process.env.PRICE_PER_MINUTE_INR || 4),
        mode: "web_demo",
      },
    });

    return NextResponse.json(session);
  } catch (err) {
    console.error("[POST /api/demo-token] Error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not start demo call" },
      { status: 500 }
    );
  }
}
