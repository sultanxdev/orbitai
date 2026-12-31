import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { dispatchOutboundSipCall } from "@/lib/voice/livekit";
import { enqueueScheduledCall } from "@/lib/voice/call-queue";
import { parseLeadWebhookPayload } from "@/lib/domain/lead-webhook";
import {
  getNextIstWindowStart,
  isLeadWithinSevenDays,
  isWithinIstCallingWindow,
  normalizeIndianPhone,
} from "@/lib/domain/time-guard";
import { decryptSecret } from "@/lib/security/crypto";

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
    const rawJson = JSON.parse(rawBody) as unknown;
    const apiKey = req.headers.get("x-api-key")?.trim();
    const metaSig = req.headers.get("x-hub-signature-256");

    const profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });
    if (!profile) {
      return NextResponse.json({ error: "Company profile not seeded" }, { status: 500 });
    }

    const parsedLead = parseLeadWebhookPayload(rawJson);
    const authorizedByKey = Boolean(apiKey && timingSafeEquals(apiKey, profile.webhookApiKey));
    const authorizedByGoogleKey = Boolean(
      parsedLead?.googleKey && timingSafeEquals(parsedLead.googleKey, profile.webhookApiKey)
    );
    const authorizedByMeta = verifyMetaSignature(rawBody, metaSig);

    if (!authorizedByKey && !authorizedByGoogleKey && !authorizedByMeta) {
      return NextResponse.json(
        { error: "Unauthorized: valid x-api-key, google_key, or Meta signature required" },
        { status: 401 }
      );
    }

    if (!parsedLead) {
      return NextResponse.json(
        {
          error:
            "Invalid lead payload. Send { name, phone } or a Google Ads user_column_data webhook payload.",
        },
        { status: 400 }
      );
    }

    const phone = normalizeIndianPhone(parsedLead.phone);
    if (!phone) {
      return NextResponse.json(
        { error: "Phone must be a valid Indian 10-digit or +91 number" },
        { status: 400 }
      );
    }

    if (parsedLead.externalLeadId) {
      const existing = await prisma.lead.findUnique({
        where: { externalLeadId: parsedLead.externalLeadId },
      });
      if (existing) {
        return NextResponse.json({ ok: true, deduplicated: true, leadId: existing.id });
      }
    }

    const enquiryDate = parsedLead.enquiryCreatedAt
      ? new Date(parsedLead.enquiryCreatedAt)
      : new Date();
    const withinSevenDays = isLeadWithinSevenDays(enquiryDate);

    const optedOutExisting = await prisma.lead.findFirst({
      where: { phone, status: "NOT_INTERESTED" },
      select: { id: true },
    });

    // Step 1: Always persist the enquiry to PostgreSQL first.
    const lead = await prisma.lead.create({
      data: {
        externalLeadId: parsedLead.externalLeadId,
        name: parsedLead.name,
        phone,
        source: parsedLead.source,
        score: 10,
        heat: "COLD",
      },
    });

    const shouldDial = parsedLead.triggerCall;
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
        source: lead.source,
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
        source: lead.source,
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

    // Step 2: Immediately trigger outbound AI call after DB save (targets <30s connection).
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
        ratePerMinuteInr: profile.ratePerMinuteInr,
        mode: "sip",
      },
    });

    return NextResponse.json({
      ok: true,
      leadId: lead.id,
      source: lead.source,
      dialed: true,
      roomName: result.roomName,
    });
  } catch (err) {
    console.error("[POST /api/webhooks/meta] Error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
