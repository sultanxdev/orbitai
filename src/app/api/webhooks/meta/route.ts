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
  fetchMetaLeadDetails,
  parseLeadWebhookPayload,
  parseMetaLeadgenEvents,
} from "@/lib/domain/lead-webhook";
import { normalizeIndianPhone } from "@/lib/domain/time-guard";
import { routeAndProcessEnquiry } from "@/lib/voice/enquiry-router";

function timingSafeEquals(aValue: string, bValue: string): boolean {
  const a = Buffer.from(aValue);
  const b = Buffer.from(bValue);
  return a.length === b.length && timingSafeEqual(a, b);
}

function verifyMetaSignature(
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

export async function POST(req: NextRequest) {
  const receivedAt = Date.now();
  try {
    const rawBody = await req.text();
    const rawJson = JSON.parse(rawBody) as unknown;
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
      return NextResponse.json(
        { error: "Unauthorized: valid x-api-key, google_key, or Meta signature required" },
        { status: 401 }
      );
    }

    // Branch 1: Native Meta Lead Ads webhook ({ object: "page", entry: [{ changes: [{ value: { leadgen_id } }] }] })
    if (metaEvents.length > 0) {
      const results = [];
      for (const ev of metaEvents) {
        const eventRow = await prisma.webhookEvent
          .upsert({
            where: { externalEventId: `meta_${ev.leadgenId}` },
            update: {},
            create: {
              workspaceId: DEFAULT_WORKSPACE_ID,
              source: "meta_lead_ad",
              externalEventId: `meta_${ev.leadgenId}`,
              status: "RECEIVED",
              payloadJson: ev as unknown as Prisma.InputJsonValue,
            },
          })
          .catch(() => null);

        if (!metaSecrets.pageAccessToken) {
          if (eventRow) {
            await prisma.webhookEvent.update({
              where: { id: eventRow.id },
              data: {
                status: "FAILED",
                errorMessage: "META_PAGE_ACCESS_TOKEN not configured in Settings → Meta Configuration.",
                processedAt: new Date(),
              },
            });
          }
          results.push({ leadgenId: ev.leadgenId, ok: false, reason: "Missing Meta Page Access Token" });
          continue;
        }

        try {
          const adForm = await prisma.adFormMapping.findUnique({
            where: { metaFormId: ev.formId },
            select: { fieldMapJson: true },
          });
          const fieldMap =
            adForm?.fieldMapJson && typeof adForm.fieldMapJson === "object"
              ? (adForm.fieldMapJson as Record<string, string>)
              : null;

          const details = await fetchMetaLeadDetails({
            leadgenId: ev.leadgenId,
            pageAccessToken: metaSecrets.pageAccessToken,
            fieldMap,
          });

          const phoneE164 = details ? normalizeIndianPhone(details.phone) : null;
          if (!details || !phoneE164) {
            if (eventRow) {
              await prisma.webhookEvent.update({
                where: { id: eventRow.id },
                data: {
                  status: "IGNORED",
                  errorMessage: "No valid Indian phone number found in Meta lead fields.",
                  processedAt: new Date(),
                },
              });
            }
            results.push({ leadgenId: ev.leadgenId, ok: false, reason: "Invalid or missing phone" });
            continue;
          }

          const routed = await routeAndProcessEnquiry({
            workspaceId: DEFAULT_WORKSPACE_ID,
            metaFormId: ev.formId,
            metaPageId: ev.pageId,
            metaLeadgenId: ev.leadgenId,
            name: details.name,
            phoneE164,
            email: details.email,
            bhk: details.bhk,
            budget: details.budget,
            source: "meta_lead_ad",
            enquiryCreatedAt: ev.createdAt ? new Date(ev.createdAt) : new Date(),
            triggerCall: metaSecrets.autoDialEnabled,
            samplePayload: details.rawFields,
          });

          const latencySec = Number(((Date.now() - receivedAt) / 1000).toFixed(2));
          if (eventRow) {
            await prisma.webhookEvent.update({
              where: { id: eventRow.id },
              data: {
                status: routed.dialed ? "PROCESSED" : routed.queued ? "QUEUED" : "IGNORED",
                callbackLatencySec: latencySec,
                errorMessage: routed.dialed ? null : routed.reason,
                processedAt: new Date(),
              },
            });
          }
          results.push({ leadgenId: ev.leadgenId, ok: true, ...routed });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Meta lead processing error";
          if (eventRow) {
            await prisma.webhookEvent.update({
              where: { id: eventRow.id },
              data: { status: "FAILED", errorMessage: msg, processedAt: new Date() },
            });
          }
          results.push({ leadgenId: ev.leadgenId, ok: false, reason: msg });
        }
      }

      return NextResponse.json({ ok: true, eventsProcessed: results.length, results });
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

    const phone = normalizeIndianPhone(parsedLead.phone);
    if (!phone) {
      return NextResponse.json(
        { error: "Phone must be a valid Indian 10-digit or +91 number" },
        { status: 400 }
      );
    }

    const routed = await routeAndProcessEnquiry({
      workspaceId: DEFAULT_WORKSPACE_ID,
      metaFormId: parsedLead.metaFormId,
      metaPageId: parsedLead.metaPageId,
      externalLeadId: parsedLead.externalLeadId,
      name: parsedLead.name,
      phoneE164: phone,
      source: parsedLead.source,
      enquiryCreatedAt: parsedLead.enquiryCreatedAt
        ? new Date(parsedLead.enquiryCreatedAt)
        : new Date(),
      triggerCall: parsedLead.triggerCall && metaSecrets.autoDialEnabled,
      samplePayload: rawJson,
    });

    await prisma.webhookEvent
      .create({
        data: {
          workspaceId: DEFAULT_WORKSPACE_ID,
          source: parsedLead.source,
          externalEventId: parsedLead.externalLeadId
            ? `${parsedLead.source}_${parsedLead.externalLeadId}`
            : undefined,
          status: routed.dialed ? "PROCESSED" : routed.queued ? "QUEUED" : "IGNORED",
          callbackLatencySec: Number(((Date.now() - receivedAt) / 1000).toFixed(2)),
          errorMessage: routed.dialed ? null : routed.reason,
          payloadJson: rawJson as Prisma.InputJsonValue,
          processedAt: new Date(),
        },
      })
      .catch(() => null);

    return NextResponse.json({
      ok: true,
      leadId: routed.enquiryId,
      enquiryId: routed.enquiryId,
      projectId: routed.projectId,
      usedFallbackProject: routed.usedFallbackProject,
      deduplicated: routed.deduplicated ?? false,
      dialed: routed.dialed,
      queued: routed.queued,
      roomName: routed.roomName,
      reason: routed.reason,
    });
  } catch (err) {
    console.error("[POST /api/webhooks/meta] Error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
