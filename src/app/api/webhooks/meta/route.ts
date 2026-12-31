import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { dispatchOutboundSipCall } from "@/lib/voice/livekit";
import { enqueueScheduledCall } from "@/lib/voice/call-queue";
import {
  getNextIstWindowStart,
  isLeadWithinSevenDays,
  isWithinIstCallingWindow,
  normalizeIndianPhone,
} from "@/lib/domain/time-guard";
import { decryptSecret } from "@/lib/security/crypto";

const webhookSchema = z.object({
  externalLeadId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1),
  phone: z.string().trim().min(8),
  source: z.string().trim().optional(),
  enquiryCreatedAt: z.string().datetime().optional(),
  triggerCall: z.boolean().optional(),
});

function timingSafeEquals(aValue: string, bValue: string): boolean {
  const a = Buffer.from(aValue);
  const b = Buffer.from(bValue);
  return a.length === b.length && timingSafeEqual(a, b);
}

function verifyMetaSignature(rawBody: string, signatureHeader: string | null): boolean {
  const secret = process.env.META_APP_SECRET?.trim();
  if (!secret || !signatureHeader) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  const a = Buffer.from(expected);
  const b = Buffer.from(signatureHeader);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");
  const expected = process.env.META_WEBHOOK_VERIFY_TOKEN?.trim();

  if (mode === "subscribe" && token && expected && timingSafeEquals(token, expected)) {
    return new NextResponse(challenge ?? "", { status: 200 });
  }
  return NextResponse.json({ error: "Invalid verify token" }, { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const apiKey = req.headers.get("x-api-key")?.trim();
    const metaSig = req.headers.get("x-hub-signature-256");

    const profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });
    if (!profile) {
      return NextResponse.json({ error: "Company profile not seeded" }, { status: 500 });
    }

    const authorizedByKey = Boolean(apiKey && timingSafeEquals(apiKey, profile.webhookApiKey));
    const authorizedByMeta = verifyMetaSignature(rawBody, metaSig);

    if (!authorizedByKey && !authorizedByMeta) {
      return NextResponse.json(
        { error: "Unauthorized: valid x-api-key or Meta signature required" },
        { status: 401 }
      );
    }

    const parsed = webhookSchema.safeParse(JSON.parse(rawBody));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid lead payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const phone = normalizeIndianPhone(parsed.data.phone);
    if (!phone) {
      return NextResponse.json(
        { error: "Phone must be a valid Indian 10-digit or +91 number" },
        { status: 400 }
      );
    }

    if (parsed.data.externalLeadId) {
      const existing = await prisma.lead.findUnique({
        where: { externalLeadId: parsed.data.externalLeadId },
      });
      if (existing) {
        return NextResponse.json({ ok: true, deduplicated: true, leadId: existing.id });
      }
    }

    const enquiryDate = parsed.data.enquiryCreatedAt
      ? new Date(parsed.data.enquiryCreatedAt)
      : new Date();
    const withinSevenDays = isLeadWithinSevenDays(enquiryDate);

    const optedOutExisting = await prisma.lead.findFirst({
      where: { phone, status: "NOT_INTERESTED" },
      select: { id: true },
    });

    const lead = await prisma.lead.create({
      data: {
        externalLeadId: parsed.data.externalLeadId,
        name: parsed.data.name,
        phone,
        source: parsed.data.source || "meta_lead_ad",
        score: 10,
        heat: "COLD",
      },
    });

    const shouldDial = parsed.data.triggerCall !== false;
    const insideIstWindow = isWithinIstCallingWindow();

    if (
      shouldDial &&
      profile.sipTrunkId &&
      withinSevenDays &&
      !optedOutExisting &&
      !insideIstWindow
    ) {
      const scheduledFor = getNextIstWindowStart();
      const { job } = await enqueueScheduledCall({
        leadId: lead.id,
        reason: "AFTER_HOURS",
        scheduledFor,
      });

      return NextResponse.json({
        ok: true,
        leadId: lead.id,
        dialed: false,
        queued: true,
        scheduledCallId: job.id,
        scheduledFor: job.scheduledFor.toISOString(),
        reason: "Lead saved and queued for the next 09:00 IST calling window.",
      });
    }

    if (!shouldDial || !profile.sipTrunkId || !withinSevenDays || Boolean(optedOutExisting)) {
      return NextResponse.json({
        ok: true,
        leadId: lead.id,
        dialed: false,
        queued: false,
        reason: optedOutExisting
          ? "Lead saved; phone previously opted out (NOT_INTERESTED)."
          : !withinSevenDays
            ? "Lead saved; TRAI guard blocked auto-dial (>7 days old)."
            : !profile.sipTrunkId
              ? "Lead saved; configure LiveKit SIP trunk ID in Property Data settings."
              : "Lead saved without dialing.",
      });
    }

    const result = await dispatchOutboundSipCall({
      sipTrunkId: profile.sipTrunkId,
      leadId: lead.id,
      leadName: lead.name,
      phone: lead.phone,
      metadata: {
        leadId: lead.id,
        leadName: lead.name,
        leadPhone: lead.phone,
        companyName: profile.companyName,
        projectName: profile.projectName,
        location: profile.location,
        priceRange: profile.priceRange,
        configurations: profile.configurations,
        amenities: profile.amenities,
        brochureUrl: profile.brochureUrl,
        mapsUrl: profile.mapsUrl,
        agentName: profile.agentName,
        ownerAlertEmail: profile.ownerAlertEmail,
        waPhoneId: profile.waPhoneId,
        waToken: decryptSecret(profile.waToken),
        dodoCustomerId: profile.dodoCustomerId,
        ratePerMinuteInr: profile.ratePerMinuteInr,
        mode: "sip",
      },
    });

    return NextResponse.json({ ok: true, leadId: lead.id, dialed: true, roomName: result.roomName });
  } catch (err) {
    console.error("[POST /api/webhooks/meta] Error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
