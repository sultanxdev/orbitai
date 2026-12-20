import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";

const updateSchema = z.object({
  companyName: z.string().trim().min(1).max(120),
  projectName: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(200),
  priceRange: z.string().trim().min(1).max(300),
  configurations: z.string().trim().min(1).max(500),
  amenities: z.string().trim().min(1).max(1000),
  brochureUrl: z.string().trim().url(),
  mapsUrl: z.string().trim().url(),
  agentName: z.string().trim().min(1).max(50),
  ownerAlertEmail: z.string().trim().email().optional().or(z.literal("")),
  sipTrunkId: z.string().trim().optional().or(z.literal("")),
  ratePerMinuteInr: z.number().min(0).max(500),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });
  return NextResponse.json({
    profile: profile
      ? {
          id: profile.id,
          companyName: profile.companyName,
          projectName: profile.projectName,
          location: profile.location,
          priceRange: profile.priceRange,
          configurations: profile.configurations,
          amenities: profile.amenities,
          brochureUrl: profile.brochureUrl,
          mapsUrl: profile.mapsUrl,
          agentName: profile.agentName,
          webhookApiKey: profile.webhookApiKey,
          ownerAlertEmail: profile.ownerAlertEmail ?? "",
          sipTrunkId: profile.sipTrunkId ?? "",
          hasWhatsApp: Boolean(profile.waPhoneId && profile.waToken),
          dodoCustomerId: profile.dodoCustomerId ?? "",
          ratePerMinuteInr: profile.ratePerMinuteInr,
        }
      : null,
  });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const profile = await prisma.companyProfile.upsert({
    where: { id: "default" },
    update: {
      companyName: parsed.data.companyName,
      projectName: parsed.data.projectName,
      location: parsed.data.location,
      priceRange: parsed.data.priceRange,
      configurations: parsed.data.configurations,
      amenities: parsed.data.amenities,
      brochureUrl: parsed.data.brochureUrl,
      mapsUrl: parsed.data.mapsUrl,
      agentName: parsed.data.agentName,
      ownerAlertEmail: parsed.data.ownerAlertEmail || null,
      sipTrunkId: parsed.data.sipTrunkId || null,
      ratePerMinuteInr: parsed.data.ratePerMinuteInr,
    },
    create: {
      id: "default",
      companyName: parsed.data.companyName,
      projectName: parsed.data.projectName,
      location: parsed.data.location,
      priceRange: parsed.data.priceRange,
      configurations: parsed.data.configurations,
      amenities: parsed.data.amenities,
      brochureUrl: parsed.data.brochureUrl,
      mapsUrl: parsed.data.mapsUrl,
      agentName: parsed.data.agentName,
      ownerAlertEmail: parsed.data.ownerAlertEmail || null,
      sipTrunkId: parsed.data.sipTrunkId || null,
      ratePerMinuteInr: parsed.data.ratePerMinuteInr,
    },
  });

  return NextResponse.json({ ok: true, profile });
}
