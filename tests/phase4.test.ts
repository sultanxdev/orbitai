import assert from "node:assert/strict";
import test from "node:test";
import {
  estimateEmiService,
  runToolWithGuard,
} from "../src/lib/agent-tools/services";
import {
  signPropertyKitToken,
  verifyPropertyKitToken,
} from "../src/lib/notifications/property-kit-token";
import { deliverPropertyKit } from "../src/lib/notifications/router";

test("signPropertyKitToken and verifyPropertyKitToken validate signature and reject tampering/expiry", () => {
  const secret = "test-kit-signing-secret";
  const token = signPropertyKitToken(
    { enquiryId: "enq_1", projectId: "proj_1", ttlDays: 7 },
    secret
  );

  const verified = verifyPropertyKitToken(token, secret);
  assert.equal(verified?.enquiryId, "enq_1");
  assert.equal(verified?.projectId, "proj_1");

  // Tampered signature rejected
  const tampered = `${token.slice(0, -2)}ZZ`;
  assert.equal(verifyPropertyKitToken(tampered, secret), null);

  // Wrong secret rejected
  assert.equal(verifyPropertyKitToken(token, "wrong-secret"), null);

  // Expired token rejected
  const expired = signPropertyKitToken(
    { enquiryId: "enq_1", projectId: "proj_1", ttlDays: -1 },
    secret
  );
  assert.equal(verifyPropertyKitToken(expired, secret), null);
});

test("deliverPropertyKit follows MSG91 -> Fast2SMS -> manual_queue fallback chain", async () => {
  const prevMsg91 = process.env.MSG91_AUTH_KEY;
  const prevFast = process.env.FAST2SMS_API_KEY;
  const prevResend = process.env.RESEND_API_KEY;
  delete process.env.MSG91_AUTH_KEY;
  delete process.env.FAST2SMS_API_KEY;
  delete process.env.RESEND_API_KEY;

  try {
    // 1) MSG91 succeeds
    const r1 = await deliverPropertyKit({
      toPhone: "+919811000101",
      leadName: "Rahul",
      projectName: "Skyline",
      kitUrl: "https://orbitai.sultanx.dev/p/skyline?t=abc",
      keys: {
        msg91: { primary: "msg91_key", secondary: null, tertiary: null, extraConfig: null, slots: [] },
      },
      fetchImpl: async () => new Response("ok", { status: 200 }),
    });
    assert.equal(r1.delivered, true);
    assert.equal(r1.channel, "sms_msg91");

    // 2) MSG91 fails -> Fast2SMS succeeds
    const calls: string[] = [];
    const r2 = await deliverPropertyKit({
      toPhone: "+919811000101",
      leadName: "Rahul",
      projectName: "Skyline",
      kitUrl: "https://orbitai.sultanx.dev/p/skyline?t=abc",
      keys: {
        msg91: { primary: "msg91_key", secondary: null, tertiary: null, extraConfig: null, slots: [] },
        fast2sms: { primary: "fast_key", secondary: null, tertiary: null, extraConfig: null, slots: [] },
      },
      fetchImpl: async (url) => {
        calls.push(String(url));
        if (String(url).includes("msg91")) return new Response("fail", { status: 500 });
        return new Response("ok", { status: 200 });
      },
    });
    assert.equal(r2.delivered, true);
    assert.equal(r2.channel, "sms_fast2sms");
    assert.equal(calls.length, 2);

    // 3) No SMS or email configured -> manual_queue
    const r3 = await deliverPropertyKit({
      toPhone: "+919811000101",
      leadName: "Rahul",
      projectName: "Skyline",
      kitUrl: "https://orbitai.sultanx.dev/p/skyline?t=abc",
    });
    assert.equal(r3.delivered, false);
    assert.equal(r3.channel, "manual_queue");
  } finally {
    if (prevMsg91 !== undefined) process.env.MSG91_AUTH_KEY = prevMsg91;
    if (prevFast !== undefined) process.env.FAST2SMS_API_KEY = prevFast;
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
  }
});

test("runToolWithGuard triggers spoken filler when slow and enforces timeout", async () => {
  let fillerFired = false;
  const ok = await runToolWithGuard(
    async () => {
      await new Promise((r) => setTimeout(r, 60));
      return "done";
    },
    {
      fillerDelayMs: 15,
      timeoutMs: 300,
      onSlow: () => {
        fillerFired = true;
      },
    }
  );
  assert.equal(ok, "done");
  assert.equal(fillerFired, true);

  await assert.rejects(
    () =>
      runToolWithGuard(
        () => new Promise((r) => setTimeout(r, 200)),
        { timeoutMs: 30, fillerDelayMs: 100 }
      ),
    /timed out/
  );
});

test("estimateEmiService computes accurate spoken summary", () => {
  const res = estimateEmiService({
    propertyPriceLakhs: 120,
    downPaymentPercent: 25,
    annualInterestRate: 8.5,
    tenureYears: 20,
  });
  assert.equal(res.loanAmountLakhs, 90);
  assert.ok(res.monthlyEmiInr > 77000 && res.monthlyEmiInr < 79000);
  assert.match(res.spokenSummary, /EMI/);
});
