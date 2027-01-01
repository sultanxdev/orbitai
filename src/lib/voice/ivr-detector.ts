export type IvrDetectionReason = "BUSY" | "NO_ANSWER" | "VOICEMAIL";

const BUSY_PATTERNS: RegExp[] = [
  /\bcurrently busy\b/i,
  /\bis busy\b/i,
  /\bvyast hai\b/i,
  /\banother call\b/i,
  /\bdoosri call\b/i,
  /\bwaiting on another\b/i,
];

const NO_ANSWER_PATTERNS: RegExp[] = [
  /\bswitched off\b/i,
  /\bnot reachable\b/i,
  /\bunreachable\b/i,
  /\bband hai\b/i,
  /\bsampark nahi ho pa raha\b/i,
  /\bdoes not exist\b/i,
  /\bnot answering\b/i,
  /\bnot picking up\b/i,
  /\bout of coverage\b/i,
  /\bkavarej\b/i,
];

const VOICEMAIL_PATTERNS: RegExp[] = [
  /\bvoice\s?mail\b/i,
  /\bleave a message\b/i,
  /\bafter the beep\b/i,
  /\bafter the tone\b/i,
  /\brecord your message\b/i,
];

/**
 * Detects Indian telecom IVR / switched-off / busy / voicemail prompts in early
 * caller transcripts so the voice worker hangs up quickly and schedules a retry.
 */
export function detectIndianCarrierIvr(
  text: string,
  elapsedSec: number
): { detected: boolean; reason?: IvrDetectionReason } {
  // Only inspect early call announcements (first 25 seconds) to avoid false positives
  if (elapsedSec > 25) return { detected: false };
  const cleaned = text.trim();
  if (!cleaned) return { detected: false };

  if (VOICEMAIL_PATTERNS.some((rx) => rx.test(cleaned))) {
    return { detected: true, reason: "VOICEMAIL" };
  }
  if (BUSY_PATTERNS.some((rx) => rx.test(cleaned))) {
    return { detected: true, reason: "BUSY" };
  }
  if (NO_ANSWER_PATTERNS.some((rx) => rx.test(cleaned))) {
    return { detected: true, reason: "NO_ANSWER" };
  }
  return { detected: false };
}

/**
 * Maps LiveKit SIP / participant disconnect reason strings to retryable queue reasons.
 */
export function classifyLiveKitDisconnectReason(
  disconnectReason: string | null | undefined
): { retryable: boolean; reason: "NO_ANSWER" | "BUSY" | "MANUAL_RETRY" } {
  const norm = (disconnectReason || "").toUpperCase();
  if (norm.includes("BUSY") || norm.includes("REJECTED")) {
    return { retryable: true, reason: "BUSY" };
  }
  if (
    norm.includes("UNAVAILABLE") ||
    norm.includes("NO_ANSWER") ||
    norm.includes("TIMEOUT") ||
    norm.includes("SIP_TRUNK_FAILURE") ||
    norm.includes("JOIN_FAILURE")
  ) {
    return { retryable: true, reason: "NO_ANSWER" };
  }
  return { retryable: false, reason: "MANUAL_RETRY" };
}
