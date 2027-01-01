import { Resend } from "resend";

function getResendClient(apiKeyOverride?: string | null) {
  const apiKey = apiKeyOverride?.trim() || process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Orbit AI <onboarding@resend.dev>";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name?: string | null;
  url: string;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const resend = getResendClient();
  if (!resend) {
    console.log(`[resend] Password reset skipped (no RESEND_API_KEY). Reset URL: ${params.url}`);
    return { sent: false, skipped: true };
  }

  const safeName = escapeHtml(params.name || "there");
  const safeUrl = escapeHtml(params.url);

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: "Reset your Orbit AI password",
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#f1f5f9;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#34d399;">Reset your Orbit AI password</h2>
        <p style="color:#cbd5e1;line-height:1.6;">Hi ${safeName},</p>
        <p style="color:#cbd5e1;line-height:1.6;">We received a request to reset your password. Click the button below to choose a new password:</p>
        <p style="margin:24px 0;">
          <a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#10b981;color:#022c22;text-decoration:none;border-radius:8px;font-weight:600;">Reset Password</a>
        </p>
        <p style="color:#94a3b8;font-size:13px;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { sent: true };
}

export async function sendWelcomeEmail(params: {
  to: string;
  name?: string | null;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const resend = getResendClient();
  if (!resend) return { sent: false, skipped: true };

  const safeName = escapeHtml(params.name || "there");
  const appUrl = escapeHtml(process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev");

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: "Welcome to Orbit AI",
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#f1f5f9;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#34d399;">Welcome to Orbit AI, ${safeName}!</h2>
        <p style="color:#cbd5e1;line-height:1.6;">Your real estate Hinglish voice AI dashboard is ready. Configure your project details and test a live call directly from your browser.</p>
        <p style="margin:24px 0;">
          <a href="${appUrl}/dashboard" style="display:inline-block;padding:12px 20px;background:#10b981;color:#022c22;text-decoration:none;border-radius:8px;font-weight:600;">Open Dashboard</a>
        </p>
      </div>
    `,
  });

  return { sent: true };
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
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const resend = getResendClient(params.apiKey);
  if (!resend) return { sent: false, skipped: true };

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `🔥 Hot Lead (${params.score}/100): ${params.leadName}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#0f172a;color:#f1f5f9;border-radius:12px;">
        <h2 style="margin:0 0 12px;color:#fb7185;">🔥 Hot Lead Detected (Score: ${params.score}/100)</h2>
        <ul style="color:#e2e8f0;line-height:1.8;padding-left:18px;">
          ${params.projectName ? `<li><strong>Project:</strong> ${escapeHtml(params.projectName)}</li>` : ""}
          <li><strong>Name:</strong> ${escapeHtml(params.leadName)}</li>
          <li><strong>Phone:</strong> ${escapeHtml(params.phone)}</li>
          <li><strong>BHK:</strong> ${escapeHtml(params.bhk || "Not specified")}</li>
          <li><strong>Budget:</strong> ${escapeHtml(params.budget || "Not specified")}</li>
          <li><strong>Site Visit:</strong> ${escapeHtml(params.visitSlot || "Not booked")}</li>
        </ul>
        <p style="color:#cbd5e1;background:#1e293b;padding:12px;border-radius:8px;">${escapeHtml(params.summary)}</p>
      </div>
    `,
  });

  return { sent: true };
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
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const resend = getResendClient(params.apiKey);
  if (!resend) return { sent: false, skipped: true };

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `New OrbitAI Access Request: ${params.name} (${params.companyName})`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#F7F6F2;color:#202310;border-radius:12px;border:1px solid #E5E3DB;">
        <h2 style="margin:0 0 12px;color:#F45B2A;">New Access / Demo Request</h2>
        <ul style="line-height:1.8;padding-left:18px;">
          <li><strong>Name:</strong> ${escapeHtml(params.name)}</li>
          <li><strong>Company:</strong> ${escapeHtml(params.companyName)}</li>
          <li><strong>Phone:</strong> ${escapeHtml(params.phone)}</li>
          <li><strong>Email:</strong> ${escapeHtml(params.email)}</li>
          ${params.city ? `<li><strong>City:</strong> ${escapeHtml(params.city)}</li>` : ""}
          ${params.monthlyLeadVolume ? `<li><strong>Monthly Leads:</strong> ${escapeHtml(params.monthlyLeadVolume)}</li>` : ""}
        </ul>
        ${params.notes ? `<p style="background:#ffffff;padding:12px;border-radius:8px;border:1px solid #E5E3DB;">${escapeHtml(params.notes)}</p>` : ""}
      </div>
    `,
  });

  return { sent: true };
}

export async function sendPropertyKitEmail(params: {
  to: string;
  leadName?: string | null;
  projectName: string;
  kitUrl: string;
  apiKey?: string | null;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const resend = getResendClient(params.apiKey);
  if (!resend) return { sent: false, skipped: true };

  const safeName = escapeHtml(params.leadName || "there");
  const safeProject = escapeHtml(params.projectName);
  const safeUrl = escapeHtml(params.kitUrl);

  await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `${params.projectName} — Brochure, Floor Plans & Location Pin`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#F7F6F2;color:#202310;border-radius:12px;border:1px solid #E5E3DB;">
        <h2 style="margin:0 0 12px;color:#F45B2A;">Your Digital Property Kit is ready</h2>
        <p style="line-height:1.6;">Hi ${safeName},</p>
        <p style="line-height:1.6;">Open your personalized property kit for <strong>${safeProject}</strong> to view the brochure PDF, RERA details, Google Maps pin, and interactive EMI calculator:</p>
        <p style="margin:24px 0;">
          <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#F45B2A;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:600;">Open Property Kit</a>
        </p>
      </div>
    `,
  });

  return { sent: true };
}
