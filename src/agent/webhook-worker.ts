import {
  DEFAULT_WORKSPACE_ID,
  loadMetaSecrets,
} from "../lib/config/runtime-config";
import { prisma } from "../lib/db/prisma";
import { fetchMetaLeadDetails } from "../lib/domain/lead-webhook";
import { normalizeIndianPhone } from "../lib/domain/time-guard";
import { logger } from "../lib/observability/logger";
import { processDueScheduledCalls } from "../lib/voice/call-queue";
import { routeAndProcessEnquiry } from "../lib/voice/enquiry-router";
import {
  indexApprovedKnowledgeDocs,
  processUploadedKnowledgeDocs,
} from "./rag-worker";

interface ClaimedWebhookEvent {
  id: string;
  workspaceId: string;
  source: string;
  metaLeadgenId: string | null;
  metaFormId: string | null;
  attempts: number;
  payloadJson: unknown;
  createdAt: Date;
}

const MAX_WEBHOOK_ATTEMPTS = 3;
let loopsStarted = false;
let webhookTimer: ReturnType<typeof setInterval> | null = null;
let queueTimer: ReturnType<typeof setInterval> | null = null;
let ragTimer: ReturnType<typeof setInterval> | null = null;
let webhookRunning = false;
let queueRunning = false;
let ragRunning = false;

/**
 * Atomically claims PENDING WebhookEvent rows using PostgreSQL
 * `SELECT ... FOR UPDATE SKIP LOCKED` so multiple worker instances never
 * double-process the same lead event.
 */
async function claimPendingWebhookEvents(limit = 5): Promise<ClaimedWebhookEvent[]> {
  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<ClaimedWebhookEvent[]>`
      SELECT "id", "workspaceId", "source", "metaLeadgenId", "metaFormId", "attempts", "payloadJson", "createdAt"
      FROM "WebhookEvent"
      WHERE "status" = 'PENDING' AND "attempts" < ${MAX_WEBHOOK_ATTEMPTS}
      ORDER BY "createdAt" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    `;

    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    await tx.webhookEvent.updateMany({
      where: { id: { in: ids } },
      data: {
        status: "PROCESSING",
        attempts: { increment: 1 },
      },
    });

    return rows;
  });
}

export async function processPendingWebhookEvents(limit = 5): Promise<{
  claimed: number;
  processed: number;
  queued: number;
  failed: number;
}> {
  const claimed = await claimPendingWebhookEvents(limit);
  let processed = 0;
  let queued = 0;
  let failed = 0;

  for (const ev of claimed) {
    const log = logger.child({
      webhookEventId: ev.id,
      workspaceId: ev.workspaceId,
      metaLeadgenId: ev.metaLeadgenId ?? undefined,
      metaFormId: ev.metaFormId ?? undefined,
    });

    try {
      const metaSecrets = await loadMetaSecrets(ev.workspaceId || DEFAULT_WORKSPACE_ID);
      const payload = (ev.payloadJson ?? {}) as Record<string, unknown>;

      let name = typeof payload.name === "string" ? payload.name : "";
      let phoneRaw = typeof payload.phone === "string" ? payload.phone : "";
      let email: string | undefined;
      let bhk: string | undefined;
      let budget: string | undefined;
      let enquiryCreatedAt =
        typeof payload.createdAt === "string"
          ? new Date(payload.createdAt)
          : typeof payload.enquiryCreatedAt === "string"
            ? new Date(payload.enquiryCreatedAt)
            : new Date(ev.createdAt);
      const triggerCall =
        payload.triggerCall === false ? false : metaSecrets.autoDialEnabled;

      // Native Meta Lead Ads event: hydrate lead fields via Graph API v22.0
      if (ev.source === "meta_lead_ad" && ev.metaLeadgenId && !phoneRaw) {
        if (!metaSecrets.pageAccessToken) {
          throw new Error("META_PAGE_ACCESS_TOKEN missing in Settings → Meta Configuration.");
        }

        const adForm = ev.metaFormId
          ? await prisma.adFormMapping.findUnique({
              where: { metaFormId: ev.metaFormId },
              select: { fieldMapJson: true },
            })
          : null;

        const fieldMap =
          adForm?.fieldMapJson && typeof adForm.fieldMapJson === "object"
            ? (adForm.fieldMapJson as Record<string, string>)
            : null;

        const details = await fetchMetaLeadDetails({
          leadgenId: ev.metaLeadgenId,
          pageAccessToken: metaSecrets.pageAccessToken,
          fieldMap,
        });

        if (!details) {
          await prisma.webhookEvent.update({
            where: { id: ev.id },
            data: {
              status: "IGNORED",
              error: "No valid phone number found in Meta lead fields.",
              errorMessage: "No valid phone number found in Meta lead fields.",
              processedAt: new Date(),
            },
          });
          continue;
        }

        name = details.name;
        phoneRaw = details.phone;
        email = details.email;
        bhk = details.bhk;
        budget = details.budget;
      }

      const phoneE164 = normalizeIndianPhone(phoneRaw);
      if (!phoneE164) {
        await prisma.webhookEvent.update({
          where: { id: ev.id },
          data: {
            status: "IGNORED",
            error: "Invalid Indian phone number.",
            errorMessage: "Invalid Indian phone number.",
            processedAt: new Date(),
          },
        });
        continue;
      }

      const routed = await routeAndProcessEnquiry({
        workspaceId: ev.workspaceId || DEFAULT_WORKSPACE_ID,
        metaFormId:
          ev.metaFormId ??
          (typeof payload.metaFormId === "string" ? payload.metaFormId : undefined),
        metaPageId:
          typeof payload.pageId === "string"
            ? payload.pageId
            : typeof payload.metaPageId === "string"
              ? payload.metaPageId
              : undefined,
        metaLeadgenId: ev.metaLeadgenId ?? undefined,
        externalLeadId:
          typeof payload.externalLeadId === "string" ? payload.externalLeadId : undefined,
        name: name || "Property Buyer",
        phoneE164,
        email,
        bhk,
        budget,
        source: ev.source,
        enquiryCreatedAt: Number.isNaN(enquiryCreatedAt.getTime())
          ? new Date()
          : enquiryCreatedAt,
        triggerCall,
        samplePayload: ev.payloadJson,
      });

      const latencySec = Number(
        ((Date.now() - new Date(ev.createdAt).getTime()) / 1000).toFixed(2)
      );

      await prisma.webhookEvent.update({
        where: { id: ev.id },
        data: {
          status: routed.dialed ? "PROCESSED" : routed.queued ? "QUEUED" : "IGNORED",
          callbackLatencySec: latencySec,
          error: routed.dialed ? null : routed.reason,
          errorMessage: routed.dialed ? null : routed.reason,
          processedAt: new Date(),
        },
      });

      if (routed.queued) queued += 1;
      else processed += 1;

      log.info("WebhookEvent processed", {
        enquiryId: routed.enquiryId,
        dialed: routed.dialed,
        queued: routed.queued,
        callbackLatencySec: latencySec,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Webhook worker error";
      const exhausted = ev.attempts + 1 >= MAX_WEBHOOK_ATTEMPTS;

      await prisma.webhookEvent.update({
        where: { id: ev.id },
        data: {
          status: exhausted ? "FAILED" : "PENDING",
          error: msg.slice(0, 400),
          errorMessage: msg.slice(0, 400),
          processedAt: exhausted ? new Date() : null,
        },
      });
      failed += 1;
      log.error("WebhookEvent processing failed", { error: msg, exhausted });
    }
  }

  return { claimed: claimed.length, processed, queued, failed };
}

/**
 * Starts durable polling loops on the persistent Node.js 22 LiveKit worker:
 * - Polls WebhookEvent(status='PENDING') every 3s for fast ~30s Meta callbacks
 * - Polls ScheduledCall due retries / 09:00 IST queue every 60s
 */
export function startDurableWorkerLoops() {
  if (loopsStarted) return;
  loopsStarted = true;

  logger.info("Starting Node.js durable WebhookEvent & ScheduledCall polling loops");

  webhookTimer = setInterval(() => {
    if (webhookRunning) return;
    webhookRunning = true;
    void processPendingWebhookEvents(5)
      .catch((err) =>
        logger.warn("Webhook poll cycle failed", {
          error: err instanceof Error ? err.message : "unknown",
        })
      )
      .finally(() => {
        webhookRunning = false;
      });
  }, 3_000);

  queueTimer = setInterval(() => {
    if (queueRunning) return;
    queueRunning = true;
    void processDueScheduledCalls({ limit: 10 })
      .catch((err) =>
        logger.warn("ScheduledCall poll cycle failed", {
          error: err instanceof Error ? err.message : "unknown",
        })
      )
      .finally(() => {
        queueRunning = false;
      });
  }, 60_000);

  ragTimer = setInterval(() => {
    if (ragRunning) return;
    ragRunning = true;
    void processUploadedKnowledgeDocs(3)
      .then(() => indexApprovedKnowledgeDocs(3))
      .catch((err) =>
        logger.warn("RAG ingestion poll cycle failed", {
          error: err instanceof Error ? err.message : "unknown",
        })
      )
      .finally(() => {
        ragRunning = false;
      });
  }, 15_000);

  webhookTimer.unref?.();
  queueTimer.unref?.();
  ragTimer.unref?.();
}
