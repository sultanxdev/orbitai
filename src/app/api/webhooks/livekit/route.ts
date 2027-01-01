import { NextRequest, NextResponse } from "next/server";
import { WebhookReceiver } from "livekit-server-sdk";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import { computeRetryDelayMinutes } from "@/lib/voice/call-queue";
import { classifyLiveKitDisconnectReason } from "@/lib/voice/ivr-detector";
import {
  getNextIstWindowStart,
  isWithinIstCallingWindow,
} from "@/lib/domain/time-guard";

/**
 * LiveKit SIP & Room Disconnect Webhook Handler:
 * Re-enqueues NO_ANSWER, BUSY, and SIP dial failures into ScheduledCall
 * with capped exponential backoff (15m -> 30m -> 60m -> 240m).
 */
export async function POST(req: NextRequest) {
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();
  if (!apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "LiveKit webhook verification not configured" },
      { status: 503 }
    );
  }

  try {
    const rawBody = await req.text();
    const authHeader = req.headers.get("authorization") ?? undefined;
    const receiver = new WebhookReceiver(apiKey, apiSecret);
    const event = await receiver.receive(rawBody, authHeader);

    const roomName = event.room?.name || "";
    const participant = event.participant;
    const rawDisconnectReason = participant?.disconnectReason
      ? String(participant.disconnectReason)
      : undefined;

    if (event.event === "participant_left" || event.event === "room_finished") {
      const classification = classifyLiveKitDisconnectReason(rawDisconnectReason);

      if (classification.retryable && roomName) {
        const call = await prisma.call.findUnique({
          where: { roomName },
          select: { id: true, enquiryId: true, leadId: true, durationSec: true },
        });

        // Only retry short failed/unanswered attempts (< 15s)
        if (!call || call.durationSec < 15) {
          const existingEnqId =
            call?.enquiryId ||
            (roomName.startsWith("enq-") ? roomName.split("-")[1] : undefined);
          const existingLeadId =
            call?.leadId ||
            (roomName.startsWith("sip-") ? roomName.split("-")[1] : undefined);

          if (existingEnqId || existingLeadId) {
            const existingAttempts = await prisma.scheduledCall.count({
              where: existingEnqId
                ? { enquiryId: existingEnqId }
                : { leadId: existingLeadId },
            });

            if (existingAttempts < 3) {
              const retryAt = new Date(
                Date.now() + computeRetryDelayMinutes(existingAttempts + 1) * 60_000
              );
              const scheduledFor = isWithinIstCallingWindow(retryAt)
                ? retryAt
                : getNextIstWindowStart(retryAt);

              await prisma.scheduledCall.create({
                data: {
                  enquiryId: existingEnqId ?? null,
                  leadId: existingLeadId ?? null,
                  reason: classification.reason,
                  status: "PENDING",
                  attempts: existingAttempts,
                  maxAttempts: 3,
                  scheduledFor,
                  roomName,
                  lastError: `LiveKit disconnect: ${rawDisconnectReason || classification.reason}`,
                },
              });

              logger.info("Scheduled retry from LiveKit disconnect webhook", {
                roomName,
                enquiryId: existingEnqId,
                reason: classification.reason,
                scheduledFor: scheduledFor.toISOString(),
              });
            }
          }
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    logger.warn("LiveKit webhook rejected", {
      error: err instanceof Error ? err.message : "invalid signature",
    });
    return NextResponse.json({ error: "Invalid LiveKit webhook" }, { status: 401 });
  }
}
