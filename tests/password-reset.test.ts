import assert from "node:assert/strict";
import test from "node:test";
import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
} from "../src/lib/email/resend";

test("sendPasswordResetEmail sends HTML + text and escapes dynamic fields", async () => {
  let captured: Record<string, unknown> | null = null;
  const mockResend = {
    emails: {
      send: async (payload: Record<string, unknown>) => {
        captured = payload;
        return { data: { id: "em_123" }, error: null };
      },
    },
  };

  const res = await sendPasswordResetEmail({
    to: "owner@example.com",
    name: '<script>alert("x")</script>',
    url: "https://orbitai.sultanx.dev/reset-password?token=abc&next=1",
    expiresInMinutes: 60,
    resendClient: mockResend as unknown as Parameters<
      typeof sendPasswordResetEmail
    >[0]["resendClient"],
  });

  assert.equal(res.sent, true);
  assert.equal(res.id, "em_123");
  assert.ok(captured);
  const html = String((captured as Record<string, unknown>).html);
  const text = String((captured as Record<string, unknown>).text);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("60 minutes"));
  assert.ok(text.includes("https://orbitai.sultanx.dev/reset-password?token=abc&next=1"));
});

test("sendPasswordResetEmail surfaces Resend API errors instead of falsely returning sent:true", async () => {
  const mockResend = {
    emails: {
      send: async () => ({
        data: null,
        error: { name: "validation_error", message: "Domain not verified" },
      }),
    },
  };

  const res = await sendPasswordResetEmail({
    to: "user@example.com",
    name: "Owner",
    url: "https://orbitai.sultanx.dev/reset-password?token=xyz",
    resendClient: mockResend as unknown as Parameters<
      typeof sendPasswordResetEmail
    >[0]["resendClient"],
  });

  assert.equal(res.sent, false);
  assert.equal(res.error, "Domain not verified");
});

test("sendPasswordChangedEmail sends confirmation payload", async () => {
  let subject = "";
  const mockResend = {
    emails: {
      send: async (payload: { subject: string }) => {
        subject = payload.subject;
        return { data: { id: "em_456" }, error: null };
      },
    },
  };

  const res = await sendPasswordChangedEmail({
    to: "owner@example.com",
    name: "Rohan",
    resendClient: mockResend as unknown as Parameters<
      typeof sendPasswordChangedEmail
    >[0]["resendClient"],
  });

  assert.equal(res.sent, true);
  assert.equal(subject, "Your OrbitAI password was changed");
});
