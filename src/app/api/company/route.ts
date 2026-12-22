import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";
import { encryptSecret } from "@/lib/security/crypto";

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
  waPhoneId: z.string().trim().max(80).optional().or(z.literal("")),
  waToken: z.string().trim().max(500).optional(),
  clearWaToken: z.boolean().optional(),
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
          waPhoneId: profile.waPhoneId ?? "",
          hasWhatsApp: Boolean(profile.waPhoneId && profile.waToken),
          hasWaToken: Boolean(profile.waToken),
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

  const existing = await prisma.companyProfile.findUnique({ where: { id: "default" } });
  const nextWaToken = parsed.data.clearWaToken
    ? null
    : parsed.data.waToken && parsed.data.waToken.length > 0
      ? encryptSecret(parsed.data.waToken)
      : existing?.waToken ?? null;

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
      waPhoneId: parsed.data.waPhoneId || null,
      waToken: nextWaToken,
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
      waPhoneId: parsed.data.waPhoneId || null,
      waToken: nextWaToken,
      ratePerMinuteInr: parsed.data.ratePerMinuteInr,
    },
  });

  return NextResponse.json({
    ok: true,
    profile: {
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
      waPhoneId: profile.waPhoneId ?? "",
      hasWhatsApp: Boolean(profile.waPhoneId && profile.waToken),
      hasWaToken: Boolean(profile.waToken),
      dodoCustomerId: profile.dodoCustomerId ?? "",
      ratePerMinuteInr: profile.ratePerMinuteInr,
    },
  });
}
