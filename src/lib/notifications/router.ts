import type { ResolvedWorkspaceKeys } from "@/lib/config/runtime-config";
import { sendPropertyKitEmail } from "@/lib/email/resend";
import { logger } from "@/lib/observability/logger";

export type DeliveryChannel =
  | "sms_msg91"
  | "sms_fast2sms"
  | "email_resend"
  | "manual_queue";

export interface DeliverPropertyKitParams {
  toPhone: string;
  toEmail?: string | null;
  leadName: string;
  projectName: string;
  kitUrl: string;
  messageText?: string;
  keys?: Partial<ResolvedWorkspaceKeys>;
  fetchImpl?: typeof fetch;
}

export interface DeliverPropertyKitResult {
  delivered: boolean;
  channel: DeliveryChannel;
  reason?: string;
}

async function sendViaMsg91(params: {
  authKey: string;
  phone: string;
  text: string;
  dltTemplateId?: string;
  senderId?: string;
  fetchImpl: typeof fetch;
}): Promise<{ ok: boolean; error?: string }> {
  const mobile = params.phone.replace(/[^\d]/g, "");
  if (mobile.length < 10 || mobile === "910000000000") {
    return { ok: false, error: "Invalid/demo phone number" };
  }

  try {
    const res = await params.fetchImpl("https://control.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: {
        authkey: params.authKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        template_id: params.dltTemplateId || process.env.MSG91_TEMPLATE_ID || "orbitai_kit",
        sender: params.senderId || process.env.MSG91_SENDER_ID || "ORBITA",
        mobiles: mobile,
        message: params.text,
      }),
    });
    if (!res.ok) return { ok: false, error: `MSG91 HTTP ${res.status}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "MSG91 network error" };
  }
}

async function sendViaFast2Sms(params: {
  apiKey: string;
  phone: string;
  text: string;
  senderId?: string;
  fetchImpl: typeof fetch;
}): Promise<{ ok: boolean; error?: string }> {
  const mobile = params.phone.replace(/[^\d]/g, "").slice(-10);
  if (mobile.length !== 10 || mobile === "0000000000") {
    return { ok: false, error: "Invalid/demo phone number" };
  }

  try {
    const res = await params.fetchImpl("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: params.apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "dlt_manual",
        sender_id: params.senderId || process.env.FAST2SMS_SENDER_ID || "ORBITA",
        message: params.text,
        numbers: mobile,
      }),
    });
    if (!res.ok) return { ok: false, error: `Fast2SMS HTTP ${res.status}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Fast2SMS network error" };
  }
}

/**
 * Pluggable buyer notification router replacing WhatsApp Business API:
 * Fallback chain: DLT SMS (MSG91 -> Fast2SMS) -> Resend Email -> Manual Queue.
 */
export async function deliverPropertyKit(
  params: DeliverPropertyKitParams
): Promise<DeliverPropertyKitResult> {
  const doFetch = params.fetchImpl ?? fetch;
  const smsText =
    params.messageText ||
    `Hi ${params.leadName || "there"}, here is your Digital Property Kit for ${params.projectName}: ${params.kitUrl}`;

  // 1) Try MSG91 DLT SMS
  const msg91Key = params.keys?.msg91?.primary || process.env.MSG91_AUTH_KEY?.trim();
  if (msg91Key) {
    const extra = params.keys?.msg91?.extraConfig;
    const res = await sendViaMsg91({
      authKey: msg91Key,
      phone: params.toPhone,
      text: smsText,
      dltTemplateId:
        typeof extra?.dltTemplateId === "string" ? extra.dltTemplateId : undefined,
      senderId: typeof extra?.senderId === "string" ? extra.senderId : undefined,
      fetchImpl: doFetch,
    });
    if (res.ok) {
      return { delivered: true, channel: "sms_msg91" };
    }
    logger.warn("MSG91 SMS delivery failed; trying Fast2SMS fallback", {
      error: res.error,
    });
  }

  // 2) Try Fast2SMS DLT SMS
  const fast2SmsKey =
    params.keys?.fast2sms?.primary || process.env.FAST2SMS_API_KEY?.trim();
  if (fast2SmsKey) {
    const extra = params.keys?.fast2sms?.extraConfig;
    const res = await sendViaFast2Sms({
      apiKey: fast2SmsKey,
      phone: params.toPhone,
      text: smsText,
      senderId: typeof extra?.senderId === "string" ? extra.senderId : undefined,
      fetchImpl: doFetch,
    });
    if (res.ok) {
      return { delivered: true, channel: "sms_fast2sms" };
    }
    logger.warn("Fast2SMS delivery failed; trying Resend email fallback", {
      error: res.error,
    });
  }

  // 3) Try Resend Email fallback
  const resendKey = params.keys?.resend?.primary || process.env.RESEND_API_KEY?.trim();
  if (resendKey && params.toEmail) {
    try {
      const emailRes = await sendPropertyKitEmail({
        to: params.toEmail,
        leadName: params.leadName,
        projectName: params.projectName,
        kitUrl: params.kitUrl,
        apiKey: resendKey,
      });
      if (emailRes.sent) {
        return { delivered: true, channel: "email_resend" };
      }
    } catch (err) {
      logger.warn("Resend Property Kit email fallback failed", {
        error: err instanceof Error ? err.message : "unknown",
      });
    }
  }

  // 4) Graceful Manual Share Queue fallback
  return {
    delivered: false,
    channel: "manual_queue",
    reason: "Queued for 1-tap manual share in dashboard (no active SMS/email provider).",
  };
}
