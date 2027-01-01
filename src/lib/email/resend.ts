import { Resend } from "resend";
import { logger } from "@/lib/observability/logger";

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}

function getResendClient(apiKeyOverride?: string | null) {
  const apiKey = apiKeyOverride?.trim() || process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export function isResendConfigured(apiKeyOverride?: string | null): boolean {
  return Boolean(apiKeyOverride?.trim() || process.env.RESEND_API_KEY?.trim());
}

export function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || "OrbitAI <onboarding@resend.dev>";
}

function getReplyToAddress(): string | undefined {
  return process.env.RESEND_REPLY_TO?.trim() || undefined;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapOrbitEmail(params: {
  eyebrow: string;
  title: string;
  bodyHtml: string;
  footerNote?: string;
}): string {
  return `
    <div style="margin:0;padding:32px 16px;background:#F7F6F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#202310;">
      <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E3DB;border-radius:16px;padding:32px 28px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#F45B2A;margin-bottom:10px;">
          ${escapeHtml(params.eyebrow)}
        </div>
        <h2 style="margin:0 0 14px;font-size:22px;line-height:1.25;letter-spacing:-0.02em;color:#202310;">
          ${escapeHtml(params.title)}
        </h2>
        <div style="font-size:14.5px;line-height:1.65;color:#47493E;">
          ${params.bodyHtml}
        </div>
        ${
          params.footerNote
            ? `<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #E5E3DB;font-size:12px;line-height:1.5;color:#73756D;">${params.footerNote}</p>`
            : ""
        }
      </div>
      <p style="max-width:520px;margin:14px auto 0;text-align:center;font-size:11px;color:#73756D;">
        OrbitAI · Automated Real Estate Voice Platform
      </p>
    </div>
  `;
}

/**
 * Shared Resend sender that checks `{ data, error }` returned by Resend SDK v6
 * (Resend does NOT throw on HTTP 401/403/422 errors).
 */
export async function dispatchResendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  apiKey?: string | null;
  resendClient?: Pick<Resend, "emails">;
  context?: string;
}): Promise<EmailSendResult> {
  const client = params.resendClient ?? getResendClient(params.apiKey);
  if (!client) {
    logger.warn("Resend email skipped: RESEND_API_KEY not configured", {
      context: params.context,
    });
    return { sent: false, skipped: true };
  }

  try {
    const replyTo = getReplyToAddress();
    const { data, error } = await client.emails.send({
      from: getFromAddress(),
      to: params.to,
      subject: params.subject,
      html: params.html,
      ...(params.text ? { text: params.text } : {}),
      ...(replyTo ? { replyTo } : {}),
    });

    if (error) {
      logger.error("Resend rejected email send", {
        context: params.context,
        from: getFromAddress(),
        errorName: error.name,
        errorMessage: error.message,
      });
      return { sent: false, error: error.message };
    }

    logger.info("Resend email sent", {
      context: params.context,
      emailId: data?.id,
    });
    return { sent: true, id: data?.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown Resend error";
    logger.error("Resend network/client error", {
      context: params.context,
      errorMessage: message,
    });
    return { sent: false, error: message };
  }
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name?: string | null;
  url: string;
  expiresInMinutes?: number;
  resendClient?: Pick<Resend, "emails">;
}): Promise<EmailSendResult> {
  const expires = params.expiresInMinutes ?? 60;
  const safeName = escapeHtml(params.name || "there");
  const safeUrl = escapeHtml(params.url);

  if (!params.resendClient && !isResendConfigured()) {
    logger.warn("Password reset email skipped (no RESEND_API_KEY)", {
      to: params.to,
      devResetUrl: process.env.NODE_ENV !== "production" ? params.url : undefined,
    });
    return { sent: false, skipped: true };
  }

  const html = wrapOrbitEmail({
    eyebrow: "Account Security",
    title: "Reset your OrbitAI password",
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi ${safeName},</p>
      <p style="margin:0 0 20px;">We received a request to reset the password for your OrbitAI account. Click the button below to choose a new password:</p>
      <p style="margin:0 0 22px;">
        <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background:#202310;color:#FFFFFF;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Reset Password &rarr;</a>
      </p>
      <p style="margin:0 0 8px;font-size:12.5px;color:#73756D;">Or copy and paste this link into your browser:</p>
      <p style="margin:0;word-break:break-all;font-size:12px;background:#F7F6F2;border:1px solid #E5E3DB;padding:10px 12px;border-radius:8px;color:#202310;">${safeUrl}</p>
    `,
    footerNote: `This link expires in ${expires} minutes and can only be used once. If you did not request a password reset, you can safely ignore this email.`,
  });

  const text = [
    `Hi ${params.name || "there"},`,
    "",
    "We received a request to reset the password for your OrbitAI account.",
    `Reset your password (expires in ${expires} minutes):`,
    params.url,
    "",
    "If you did not request this, you can safely ignore this email.",
  ].join("\n");

  return dispatchResendEmail({
    to: params.to,
    subject: "Reset your OrbitAI password",
    html,
    text,
    resendClient: params.resendClient,
    context: "password_reset",
  });
}

export async function sendPasswordChangedEmail(params: {
  to: string;
  name?: string | null;
  resendClient?: Pick<Resend, "emails">;
}): Promise<EmailSendResult> {
  const safeName = escapeHtml(params.name || "there");
  const appUrl = escapeHtml(process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev");

  const html = wrapOrbitEmail({
    eyebrow: "Account Security",
    title: "Your OrbitAI password was changed",
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi ${safeName},</p>
      <p style="margin:0 0 18px;">This confirms that your OrbitAI account password was recently updated and all previous sessions have been signed out.</p>
      <p style="margin:0;">
        <a href="${appUrl}/login" style="display:inline-block;padding:11px 22px;background:#202310;color:#FFFFFF;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Sign In to OrbitAI</a>
      </p>
    `,
    footerNote:
      "If you did not make this change, reset your password immediately or contact your workspace administrator.",
  });

  const text = [
    `Hi ${params.name || "there"},`,
    "",
    "Your OrbitAI account password was recently updated and all previous sessions have been signed out.",
    `Sign in: ${process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev"}/login`,
    "",
    "If you did not make this change, contact your workspace administrator immediately.",
  ].join("\n");

  return dispatchResendEmail({
    to: params.to,
    subject: "Your OrbitAI password was changed",
    html,
    text,
    resendClient: params.resendClient,
    context: "password_changed",
  });
}

export async function sendWelcomeEmail(params: {
  to: string;
  name?: string | null;
}): Promise<EmailSendResult> {
  const safeName = escapeHtml(params.name || "there");
  const appUrl = escapeHtml(process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev");

  const html = wrapOrbitEmail({
    eyebrow: "Welcome",
    title: `Welcome to OrbitAI, ${params.name || "there"}`,
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi ${safeName},</p>
      <p style="margin:0 0 20px;">Your OrbitAI workspace is ready. Sign in to configure your projects, Meta Lead Forms, and calling settings.</p>
      <p style="margin:0;">
        <a href="${appUrl}/dashboard" style="display:inline-block;padding:12px 24px;background:#202310;color:#FFFFFF;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Open Dashboard &rarr;</a>
      </p>
    `,
  });

  return dispatchResendEmail({
    to: params.to,
    subject: "Welcome to OrbitAI",
    html,
    context: "welcome",
  });
}

export async function sendHotLeadAlertEmail(params: {
  to: string;
  leadName: string;
  phone: string;
  projectName?: string | null;
  bhk?: string | null;
  budget?: string | null;
  visitSlot?: string | null;
  score: number;
  summary: string;
  apiKey?: string | null;
}): Promise<EmailSendResult> {
  const html = wrapOrbitEmail({
    eyebrow: `Hot Lead · ${params.score}/100`,
    title: params.leadName,
    bodyHtml: `
      <ul style="line-height:1.8;padding-left:18px;margin:0 0 16px;">
        ${params.projectName ? `<li><strong>Project:</strong> ${escapeHtml(params.projectName)}</li>` : ""}
        <li><strong>Name:</strong> ${escapeHtml(params.leadName)}</li>
        <li><strong>Phone:</strong> ${escapeHtml(params.phone)}</li>
        <li><strong>BHK:</strong> ${escapeHtml(params.bhk || "Not specified")}</li>
        <li><strong>Budget:</strong> ${escapeHtml(params.budget || "Not specified")}</li>
        <li><strong>Site Visit:</strong> ${escapeHtml(params.visitSlot || "Not booked")}</li>
      </ul>
      <p style="margin:0;background:#F7F6F2;border:1px solid #E5E3DB;padding:12px;border-radius:8px;color:#202310;">${escapeHtml(params.summary)}</p>
    `,
  });

  return dispatchResendEmail({
    to: params.to,
    subject: `Hot Lead (${params.score}/100): ${params.leadName}`,
    html,
    apiKey: params.apiKey,
    context: "hot_lead_alert",
  });
}

export async function sendAccessRequestEmail(params: {
  to: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  city?: string | null;
  monthlyLeadVolume?: string | null;
  notes?: string | null;
  apiKey?: string | null;
}): Promise<EmailSendResult> {
  const html = wrapOrbitEmail({
    eyebrow: "New Demo Request",
    title: `${params.name} (${params.companyName})`,
    bodyHtml: `
      <ul style="line-height:1.8;padding-left:18px;margin:0 0 16px;">
        <li><strong>Name:</strong> ${escapeHtml(params.name)}</li>
        <li><strong>Company:</strong> ${escapeHtml(params.companyName)}</li>
        <li><strong>Phone:</strong> ${escapeHtml(params.phone)}</li>
        <li><strong>Email:</strong> ${escapeHtml(params.email)}</li>
        ${params.city ? `<li><strong>City:</strong> ${escapeHtml(params.city)}</li>` : ""}
        ${params.monthlyLeadVolume ? `<li><strong>Monthly Leads:</strong> ${escapeHtml(params.monthlyLeadVolume)}</li>` : ""}
      </ul>
      ${params.notes ? `<p style="margin:0;background:#F7F6F2;border:1px solid #E5E3DB;padding:12px;border-radius:8px;color:#202310;">${escapeHtml(params.notes)}</p>` : ""}
    `,
  });

  return dispatchResendEmail({
    to: params.to,
    subject: `New OrbitAI Access Request: ${params.name} (${params.companyName})`,
    html,
    apiKey: params.apiKey,
    context: "access_request",
  });
}

export async function sendPropertyKitEmail(params: {
  to: string;
  leadName?: string | null;
  projectName: string;
  kitUrl: string;
  apiKey?: string | null;
}): Promise<EmailSendResult> {
  const safeName = escapeHtml(params.leadName || "there");
  const safeProject = escapeHtml(params.projectName);
  const safeUrl = escapeHtml(params.kitUrl);

  const html = wrapOrbitEmail({
    eyebrow: "Digital Property Kit",
    title: params.projectName,
    bodyHtml: `
      <p style="margin:0 0 12px;">Hi ${safeName},</p>
      <p style="margin:0 0 20px;">Open your personalized property kit for <strong>${safeProject}</strong> to view the brochure PDF, RERA details, Google Maps pin, and EMI calculator:</p>
      <p style="margin:0;">
        <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background:#202310;color:#FFFFFF;text-decoration:none;border-radius:10px;font-weight:600;font-size:14px;">Open Property Kit &rarr;</a>
      </p>
    `,
  });

  return dispatchResendEmail({
    to: params.to,
    subject: `${params.projectName} — Brochure, Floor Plans & Location Pin`,
    html,
    apiKey: params.apiKey,
    context: "property_kit",
  });
}
