import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import {
  DEFAULT_WORKSPACE_ID,
  ensureDefaultWorkspace,
  loadMetaSecrets,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import {
  parseLeadWebhookPayload,
  parseMetaLeadgenEvents,
} from "@/lib/domain/lead-webhook";
import { normalizeIndianPhone } from "@/lib/domain/time-guard";
import { logger } from "@/lib/observability/logger";

export function timingSafeEquals(aValue: string, bValue: string): boolean {
  const a = Buffer.from(aValue);
  const b = Buffer.from(bValue);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string | null
): boolean {
  if (!secret || !signatureHeader) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  return timingSafeEquals(expected, signatureHeader);
}

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");
  const metaSecrets = await loadMetaSecrets(DEFAULT_WORKSPACE_ID);

  if (
    mode === "subscribe" &&
    token &&
    metaSecrets.verifyToken &&
    timingSafeEquals(token, metaSecrets.verifyToken)
  ) {
    return new NextResponse(challenge ?? "", { status: 200 });
  }
  return NextResponse.json({ error: "Invalid verify token" }, { status: 403 });
}

/**
 * Thin Cloudflare Edge Webhook Handler:
 * 1. Verify X-Hub-Signature-256 (or x-api-key / google_key).
 * 2. Persist WebhookEvent(status='PENDING') idempotently.
 * 3. Return 200 OK immediately — NO Graph API fetches, NO SIP dispatch, NO ctx.waitUntil.
 *    The persistent Node.js 22 worker polls PENDING rows via SELECT ... FOR UPDATE SKIP LOCKED.
 */
export async function POST(req: NextRequest) {
  const requestId = req.headers.get("cf-ray") || crypto.randomUUID();
  const log = logger.child({ requestId });

  try {
    const rawBody = await req.text();
    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
    }

    const apiKey = req.headers.get("x-api-key")?.trim();
    const metaSig = req.headers.get("x-hub-signature-256");

    await ensureDefaultWorkspace();
    const metaSecrets = await loadMetaSecrets(DEFAULT_WORKSPACE_ID);

    const parsedLead = parseLeadWebhookPayload(rawJson);
    const metaEvents = parseMetaLeadgenEvents(rawJson);

    const authorizedByKey = Boolean(
      apiKey && metaSecrets.webhookApiKey && timingSafeEquals(apiKey, metaSecrets.webhookApiKey)
    );
    const authorizedByGoogleKey = Boolean(
      parsedLead?.googleKey &&
        metaSecrets.webhookApiKey &&
        timingSafeEquals(parsedLead.googleKey, metaSecrets.webhookApiKey)
    );
    const authorizedByMeta = verifyMetaSignature(rawBody, metaSig, metaSecrets.appSecret);

    if (!authorizedByKey && !authorizedByGoogleKey && !authorizedByMeta) {
      log.warn("Unauthorized webhook request rejected");
      return NextResponse.json(
        { error: "Unauthorized: valid x-api-key, google_key, or Meta signature required" },
        { status: 401 }
      );
    }

    // Branch 1: Native Meta Lead Ads webhook ({ object: "page", entry: [{ changes: [{ value: { leadgen_id } }] }] })
    if (metaEvents.length > 0) {
      let enqueued = 0;
      let deduplicated = 0;

      for (const ev of metaEvents) {
        const existing = await prisma.webhookEvent.findUnique({
          where: { metaLeadgenId: ev.leadgenId },
          select: { id: true },
        });
        if (existing) {
          deduplicated += 1;
          continue;
        }

        await prisma.webhookEvent.create({
          data: {
            workspaceId: DEFAULT_WORKSPACE_ID,
            source: "meta_lead_ad",
            metaLeadgenId: ev.leadgenId,
            metaFormId: ev.formId,
            externalEventId: `meta_${ev.leadgenId}`,
            status: "PENDING",
            payloadJson: ev as unknown as Prisma.InputJsonValue,
          },
        });
        enqueued += 1;
      }

      log.info("Meta webhook events enqueued for durable worker", {
        enqueued,
        deduplicated,
      });

      return NextResponse.json({ ok: true, queued: enqueued, deduplicated }, { status: 200 });
    }

    // Branch 2: Direct JSON / Google Ads Lead Form Extension webhook
    if (!parsedLead) {
      return NextResponse.json(
        {
          error:
            "Invalid lead payload. Send Meta leadgen event, { name, phone }, or Google Ads user_column_data.",
        },
        { status: 400 }
      );
    }

    const phoneE164 = normalizeIndianPhone(parsedLead.phone);
    if (!phoneE164) {
      return NextResponse.json(
        { error: "Phone must be a valid Indian 10-digit or +91 number" },
        { status: 400 }
      );
    }

    const externalEventId = parsedLead.externalLeadId
      ? `${parsedLead.source}_${parsedLead.externalLeadId}`
      : undefined;

    if (externalEventId) {
      const existing = await prisma.webhookEvent.findUnique({
        where: { externalEventId },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json(
          { ok: true, queued: 0, deduplicated: 1, eventId: existing.id },
          { status: 200 }
        );
      }
    }

    const eventRow = await prisma.webhookEvent.create({
      data: {
        workspaceId: DEFAULT_WORKSPACE_ID,
        source: parsedLead.source,
        metaFormId: parsedLead.metaFormId ?? null,
        externalEventId,
        status: "PENDING",
        payloadJson: {
          ...parsedLead,
          phone: phoneE164,
        } as unknown as Prisma.InputJsonValue,
      },
      select: { id: true },
    });

    log.info("Direct/Google Ads lead event enqueued for durable worker", {
      eventId: eventRow.id,
      source: parsedLead.source,
    });

    return NextResponse.json(
      { ok: true, queued: 1, deduplicated: 0, eventId: eventRow.id },
      { status: 200 }
    );
  } catch (err) {
    log.error("Webhook enqueue failed", {
      error: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
