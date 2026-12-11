import { createHmac, timingSafeEqual } from "node:crypto";

export interface OutboxJob {
  id: string;
  tenantId: string;
  eventKey: string;
  target: string;
  payload: Record<string, unknown>;
  status: "pending" | "delivered" | "failed";
  retryCount: number;
  maxRetries: number;
  nextRetryAtMs: number;
  lastError?: string;
}

export function computeBackoffDelayMs(retryCount: number, baseMs = 1000, maxMs = 60_000): number {
  const delay = baseMs * Math.pow(2, Math.max(0, retryCount - 1));
  return Math.min(delay, maxMs);
}

/**
 * Verifies an incoming webhook HMAC-SHA256 signature against the raw payload and replay window.
 */
export function verifyWebhookSignature(params: {
  rawBody: string;
  signatureHex: string;
  timestampHeader: string;
  secret: string;
  nowMs?: number;
  toleranceMs?: number;
}): boolean {
  const nowMs = params.nowMs ?? Date.now();
  const toleranceMs = params.toleranceMs ?? 5 * 60 * 1000;
  const tsSeconds = Number(params.timestampHeader);
  if (!Number.isFinite(tsSeconds)) return false;

  const tsMs = tsSeconds * 1000;
  if (Math.abs(nowMs - tsMs) > toleranceMs) {
    return false;
  }

  const expectedHex = createHmac("sha256", params.secret)
    .update(`${params.timestampHeader}.${params.rawBody}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const actualBuf = Buffer.from(params.signatureHex.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Deduplicates webhook events per tenant before triggering side effects.
 */
export class WebhookDeduplicator {
  private readonly seenKeys = new Set<string>();

  markIfNew(tenantId: string, eventId: string): boolean {
    const composite = `${tenantId}:${eventId}`;
    if (this.seenKeys.has(composite)) {
      return false;
    }
    this.seenKeys.add(composite);
    return true;
  }
}

export async function dispatchOutboxJob(
  job: OutboxJob,
  sender: (job: OutboxJob) => Promise<void>,
  nowMs = Date.now()
): Promise<OutboxJob> {
  try {
    await sender(job);
    return {
      ...job,
      status: "delivered",
      lastError: undefined
    };
  } catch (error) {
    const nextRetryCount = job.retryCount + 1;
    const exhausted = nextRetryCount >= job.maxRetries;
    return {
      ...job,
      status: exhausted ? "failed" : "pending",
      retryCount: nextRetryCount,
      nextRetryAtMs: nowMs + computeBackoffDelayMs(nextRetryCount),
      lastError: error instanceof Error ? error.message : "Unknown delivery error"
    };
  }
}
