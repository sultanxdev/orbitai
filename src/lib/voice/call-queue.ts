import { prisma } from "@/lib/db/prisma";
import {
  getNextIstWindowStart,
  isLeadWithinSevenDays,
  isWithinIstCallingWindow,
} from "@/lib/domain/time-guard";
import { decryptSecret } from "@/lib/security/crypto";
import { dispatchEnquirySipCall, dispatchOutboundSipCall } from "@/lib/voice/livekit";

export type ScheduledCallReason =
  | "AFTER_HOURS"
  | "NO_ANSWER"
  | "BUSY"
  | "MANUAL_RETRY";

export function computeRetryDelayMinutes(attemptsCompleted: number): number {
  const safeAttempts = Math.max(1, attemptsCompleted);
  return Math.min(240, 15 * 2 ** (safeAttempts - 1));
}

export async function enqueueScheduledCall(params: {
  leadId: string;
  reason: ScheduledCallReason;
  scheduledFor?: Date;
  maxAttempts?: number;
}) {
  const existing = await prisma.scheduledCall.findFirst({
    where: {
      leadId: params.leadId,
      status: { in: ["PENDING", "PROCESSING"] },
    },
    orderBy: { createdAt: "desc" },
  });

  if (existing) {
    return { job: existing, deduplicated: true };
  }

  const now = new Date();
  const scheduledFor =
    params.scheduledFor ??
    (isWithinIstCallingWindow(now) ? now : getNextIstWindowStart(now));

  const job = await prisma.scheduledCall.create({
    data: {
      leadId: params.leadId,
      reason: params.reason,
      status: "PENDING",
      maxAttempts: params.maxAttempts ?? 3,
      scheduledFor,
    },
  });

  return { job, deduplicated: false };
}

export async function processDueScheduledCalls(options?: {
  limit?: number;
  now?: Date;
}): Promise<{
  processed: number;
  dispatched: number;
  rescheduled: number;
  cancelled: number;
  failed: number;
  skippedReason?: string;
}> {
  const now = options?.now ?? new Date();
  const limit = Math.min(50, Math.max(1, options?.limit ?? 20));

  if (!isWithinIstCallingWindow(now)) {
    return {
      processed: 0,
      dispatched: 0,
      rescheduled: 0,
      cancelled: 0,
      failed: 0,
      skippedReason: "Outside 09:00–20:45 IST calling window.",
    };
  }

  const workspace = await prisma.workspace
    .findUnique({ where: { id: "default" }, select: { isDialingPaused: true } })
    .catch(() => null);
  if (workspace?.isDialingPaused) {
    return {
      processed: 0,
      dispatched: 0,
      rescheduled: 0,
      cancelled: 0,
      failed: 0,
      skippedReason: "Global outbound dialing kill switch is paused.",
    };
  }

  const profile = await prisma.companyProfile.findUnique({
    where: { id: "default" },
  });
  if (!profile?.sipTrunkId) {
    return {
      processed: 0,
      dispatched: 0,
      rescheduled: 0,
      cancelled: 0,
      failed: 0,
      skippedReason: "Configure LiveKit SIP Trunk ID in Property Data first.",
    };
  }

  const claimedRows = await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT "id"
      FROM "ScheduledCall"
      WHERE "status" = 'PENDING' AND "scheduledFor" <= ${now}
      ORDER BY "scheduledFor" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    `;
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    await tx.scheduledCall.updateMany({
      where: { id: { in: ids } },
      data: { status: "PROCESSING" },
    });
    return ids;
  });

  if (claimedRows.length === 0) {
    return {
      processed: 0,
      dispatched: 0,
      rescheduled: 0,
      cancelled: 0,
      failed: 0,
    };
  }

  const dueJobs = await prisma.scheduledCall.findMany({
    where: { id: { in: claimedRows } },
    orderBy: { scheduledFor: "asc" },
    include: {
      lead: true,
      enquiry: { include: { contact: true } },
    },
  });

  let dispatched = 0;
  let rescheduled = 0;
  let cancelled = 0;
  let failed = 0;

  for (const job of dueJobs) {

    // Branch A: New 3-layer Enquiry scheduled call (ID-only metadata)
    if (job.enquiry) {
      if (
        job.enquiry.contact.optedOut ||
        job.enquiry.status === "NOT_INTERESTED" ||
        job.enquiry.status === "VISIT_BOOKED"
      ) {
        await prisma.scheduledCall.update({
          where: { id: job.id },
          data: {
            status: "CANCELLED",
            lastError: `Enquiry/Contact inactive (${job.enquiry.status}).`,
          },
        });
        cancelled += 1;
        continue;
      }

      if (!isLeadWithinSevenDays(job.enquiry.createdAt, now)) {
        await prisma.scheduledCall.update({
          where: { id: job.id },
          data: {
            status: "CANCELLED",
            lastError: "TRAI guard: Enquiry is older than 7 days.",
          },
        });
        cancelled += 1;
        continue;
      }

      const nextAttempts = job.attempts + 1;
      try {
        const result = await dispatchEnquirySipCall({
          sipTrunkId: profile.sipTrunkId,
          phone: job.enquiry.contact.phoneE164,
          callerName: job.enquiry.contact.name || "Property Buyer",
          metadata: {
            workspaceId: job.enquiry.workspaceId,
            projectId: job.enquiry.projectId,
            adFormMappingId: job.enquiry.adFormMappingId,
            enquiryId: job.enquiry.id,
            contactId: job.enquiry.contactId,
            mode: "sip",
          },
        });

        await prisma.scheduledCall.update({
          where: { id: job.id },
          data: {
            status: "COMPLETED",
            attempts: nextAttempts,
            roomName: result.roomName,
            lastError: null,
          },
        });
        dispatched += 1;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to dispatch queued enquiry call";

        if (nextAttempts < job.maxAttempts) {
          const retryAt = new Date(
            now.getTime() + computeRetryDelayMinutes(nextAttempts) * 60_000
          );
          const scheduledFor = isWithinIstCallingWindow(retryAt)
            ? retryAt
            : getNextIstWindowStart(retryAt);

          await prisma.scheduledCall.update({
            where: { id: job.id },
            data: {
              status: "PENDING",
              attempts: nextAttempts,
              scheduledFor,
              lastError: errorMessage,
            },
          });
          rescheduled += 1;
        } else {
          await prisma.scheduledCall.update({
            where: { id: job.id },
            data: {
              status: "FAILED",
              attempts: nextAttempts,
              lastError: errorMessage,
            },
          });
          failed += 1;
        }
      }
      continue;
    }

    // Branch B: Legacy Lead scheduled call
    if (!job.lead) {
      await prisma.scheduledCall.update({
        where: { id: job.id },
        data: { status: "CANCELLED", lastError: "Missing lead and enquiry reference." },
      });
      cancelled += 1;
      continue;
    }

    if (
      job.lead.status === "NOT_INTERESTED" ||
      job.lead.status === "VISIT_BOOKED"
    ) {
      await prisma.scheduledCall.update({
        where: { id: job.id },
        data: {
          status: "CANCELLED",
          lastError: `Lead already ${job.lead.status}.`,
        },
      });
      cancelled += 1;
      continue;
    }

    if (!isLeadWithinSevenDays(job.lead.createdAt, now)) {
      await prisma.scheduledCall.update({
        where: { id: job.id },
        data: {
          status: "CANCELLED",
          lastError: "TRAI guard: Lead enquiry is older than 7 days.",
        },
      });
      cancelled += 1;
      continue;
    }

    const nextAttempts = job.attempts + 1;
    try {
      const result = await dispatchOutboundSipCall({
        sipTrunkId: profile.sipTrunkId,
        leadId: job.lead.id,
        leadName: job.lead.name,
        phone: job.lead.phone,
        metadata: {
          leadId: job.lead.id,
          leadName: job.lead.name,
          leadPhone: job.lead.phone,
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

      await prisma.scheduledCall.update({
        where: { id: job.id },
        data: {
          status: "COMPLETED",
          attempts: nextAttempts,
          roomName: result.roomName,
          lastError: null,
        },
      });
      dispatched += 1;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to dispatch queued call";

      if (nextAttempts < job.maxAttempts) {
        const retryAt = new Date(
          now.getTime() + computeRetryDelayMinutes(nextAttempts) * 60_000
        );
        const scheduledFor = isWithinIstCallingWindow(retryAt)
          ? retryAt
          : getNextIstWindowStart(retryAt);

        await prisma.scheduledCall.update({
          where: { id: job.id },
          data: {
            status: "PENDING",
            attempts: nextAttempts,
            scheduledFor,
            lastError: errorMessage,
          },
        });
        rescheduled += 1;
      } else {
        await prisma.scheduledCall.update({
          where: { id: job.id },
          data: {
            status: "FAILED",
            attempts: nextAttempts,
            lastError: errorMessage,
          },
        });
        failed += 1;
      }
    }
  }

  return {
    processed: dispatched + rescheduled + cancelled + failed,
    dispatched,
    rescheduled,
    cancelled,
    failed,
  };
}
