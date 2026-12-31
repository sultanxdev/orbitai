import assert from "node:assert/strict";
import test from "node:test";
import { buildHinglishPrompt } from "../src/agent/prompt";
import { sendWhatsAppBrochure } from "../src/agent/whatsapp";
import { parseLeadWebhookPayload } from "../src/lib/domain/lead-webhook";
import {
  getNextIstWindowStart,
  isWithinIstCallingWindow,
} from "../src/lib/domain/time-guard";
import { decryptSecret, encryptSecret } from "../src/lib/security/crypto";
import { DistributedRateLimiter } from "../src/lib/security/rate-limit";
import { computeRetryDelayMinutes } from "../src/lib/voice/call-queue";
import {
  buildRecordingObjectKey,
  buildRecordingPublicUrl,
  getRecordingConfig,
} from "../src/lib/voice/recording";

test("getNextIstWindowStart handles before, inside, and after IST window", () => {
  // 2026-12-20T03:00:00Z = 08:30 IST -> same day 09:00 IST (03:30Z)
  const before = getNextIstWindowStart(new Date("2026-12-20T03:00:00Z"));
  assert.equal(before.toISOString(), "2026-12-20T03:30:00.000Z");
  assert.equal(isWithinIstCallingWindow(before), true);

  // 2026-12-20T06:00:00Z = 11:30 IST -> returns same timestamp
  const duringInput = new Date("2026-12-20T06:00:00Z");
  const during = getNextIstWindowStart(duringInput);
  assert.equal(during.toISOString(), duringInput.toISOString());

  // 2026-12-20T15:30:00Z = 21:00 IST -> next day 09:00 IST (2026-12-21T03:30:00Z)
  const after = getNextIstWindowStart(new Date("2026-12-20T15:30:00Z"));
  assert.equal(after.toISOString(), "2026-12-21T03:30:00.000Z");
  assert.equal(isWithinIstCallingWindow(after), true);

  // Year rollover: 2026-12-31T16:00:00Z = 21:30 IST -> 2027-01-01T03:30:00Z
  const yearEnd = getNextIstWindowStart(new Date("2026-12-31T16:00:00Z"));
  assert.equal(yearEnd.toISOString(), "2027-01-01T03:30:00.000Z");
});

test("computeRetryDelayMinutes applies capped exponential backoff", () => {
  assert.equal(computeRetryDelayMinutes(1), 15);
  assert.equal(computeRetryDelayMinutes(2), 30);
  assert.equal(computeRetryDelayMinutes(3), 60);
  assert.equal(computeRetryDelayMinutes(10), 240);
});

test("DistributedRateLimiter uses Upstash REST when configured and fails open to memory", async () => {
  const calls: string[] = [];
  let currentCount = 0;

  const mockFetch: typeof fetch = async (input) => {
    calls.push(String(input));
    currentCount += 1;
    return new Response(JSON.stringify([{ result: currentCount }, { result: 1 }]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const limiter = new DistributedRateLimiter({
    namespace: "test-demo",
    maxRequests: 2,
    windowMs: 60_000,
    redisUrl: "https://redis.example.com/",
    redisToken: "secret-token",
    fetchImpl: mockFetch,
  });

  const r1 = await limiter.check("1.2.3.4", 60_000);
  const r2 = await limiter.check("1.2.3.4", 60_000);
  const r3 = await limiter.check("1.2.3.4", 60_000);
  assert.equal(r1.backend, "redis");
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.equal(calls.length, 3);
  assert.equal(calls[0], "https://redis.example.com/pipeline");

  // Network error falls back cleanly to in-memory limiter
  const failingLimiter = new DistributedRateLimiter({
    namespace: "test-fallback",
    maxRequests: 1,
    windowMs: 60_000,
    redisUrl: "https://redis.example.com",
    redisToken: "secret-token",
    fetchImpl: async () => {
      throw new Error("network down");
    },
  });

  const f1 = await failingLimiter.check("9.9.9.9", 60_000);
  const f2 = await failingLimiter.check("9.9.9.9", 60_000);
  assert.equal(f1.backend, "memory");
  assert.equal(f1.allowed, true);
  assert.equal(f2.allowed, false);
});

test("recording helpers gate on env config and build safe object keys/URLs", () => {
  assert.equal(getRecordingConfig({}), null);
  assert.equal(getRecordingConfig({ ENABLE_CALL_RECORDING: "true" }), null);

  const cfg = getRecordingConfig({
    ENABLE_CALL_RECORDING: "true",
    RECORDING_S3_BUCKET: "orbitai-audio",
    RECORDING_S3_ACCESS_KEY: "ak",
    RECORDING_S3_SECRET_KEY: "sk",
    RECORDING_S3_ENDPOINT: "https://r2.example.com",
    RECORDING_PUBLIC_BASE_URL: "https://media.orbitai.example/",
  });
  assert.ok(cfg);
  assert.equal(cfg?.region, "auto");

  const key = buildRecordingObjectKey("sip-lead/123:test", new Date("2026-12-31T00:00:00Z"));
  assert.equal(key, "recordings/2026/12/31/sip-lead-123-test.ogg");
  assert.equal(
    buildRecordingPublicUrl(key, cfg?.publicBaseUrl),
    "https://media.orbitai.example/recordings/2026/12/31/sip-lead-123-test.ogg"
  );
  assert.equal(buildRecordingPublicUrl(key, ""), undefined);
});

test("buildHinglishPrompt embeds verified property facts and compliance rules", () => {
  const prompt = buildHinglishPrompt({
    leadName: "Aarav",
    leadPhone: "+919811000101",
    companyName: "Skyline Properties",
    projectName: "Emerald Enclave Phase 2",
    location: "Sohna Road, Gurgaon",
    priceRange: "2 BHK 92 Lakh",
    configurations: "2 BHK, 3 BHK",
    amenities: "RERA approved",
    brochureUrl: "https://example.com/b.pdf",
    mapsUrl: "https://maps.google.com/?q=Gurgaon",
    agentName: "Riya",
    ratePerMinuteInr: 4,
    mode: "sip",
  });

  assert.match(prompt, /Emerald Enclave Phase 2/);
  assert.match(prompt, /Sohna Road, Gurgaon/);
  assert.match(prompt, /recorded for quality/i);
  assert.match(prompt, /NOT_INTERESTED/);
  assert.match(prompt, /NEVER output markdown/i);
});

test("sendWhatsAppBrochure skips cleanly when unconfigured or using dummy phone", async () => {
  const prevId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const prevToken = process.env.WHATSAPP_ACCESS_TOKEN;
  delete process.env.WHATSAPP_PHONE_NUMBER_ID;
  delete process.env.WHATSAPP_ACCESS_TOKEN;
  try {
    const missing = await sendWhatsAppBrochure({
      toPhone: "+919811000101",
      leadName: "Aarav",
      projectName: "Emerald",
      brochureUrl: "https://example.com/b.pdf",
      mapsUrl: "https://maps.google.com/?q=x",
    });
    assert.equal(missing.sent, false);
    assert.equal(missing.skipped, true);

    const dummy = await sendWhatsAppBrochure({
      toPhone: "+910000000000",
      leadName: "Demo",
      projectName: "Emerald",
      brochureUrl: "https://example.com/b.pdf",
      mapsUrl: "https://maps.google.com/?q=x",
      waPhoneId: "12345",
      waToken: "token",
    });
    assert.equal(dummy.sent, false);
    assert.equal(dummy.skipped, true);
  } finally {
    if (prevId !== undefined) process.env.WHATSAPP_PHONE_NUMBER_ID = prevId;
    if (prevToken !== undefined) process.env.WHATSAPP_ACCESS_TOKEN = prevToken;
  }
});

test("parseLeadWebhookPayload parses standard Meta/web and Google Ads lead payloads", () => {
  const std = parseLeadWebhookPayload({
    externalLeadId: "meta_123",
    name: "Priya Sharma",
    phone: "9811000202",
    source: "meta_lead_ad",
  });
  assert.equal(std?.externalLeadId, "meta_123");
  assert.equal(std?.source, "meta_lead_ad");
  assert.equal(std?.triggerCall, true);

  const gads = parseLeadWebhookPayload({
    lead_id: "98765",
    google_key: "orb_secret",
    is_test: false,
    user_column_data: [
      { column_id: "FULL_NAME", string_value: "Rohan Verma" },
      { column_id: "PHONE_NUMBER", string_value: "+919811000303" },
    ],
  });
  assert.equal(gads?.externalLeadId, "gads_98765");
  assert.equal(gads?.name, "Rohan Verma");
  assert.equal(gads?.phone, "+919811000303");
  assert.equal(gads?.source, "google_ads");
  assert.equal(gads?.googleKey, "orb_secret");
  assert.equal(gads?.triggerCall, true);

  const gadsTest = parseLeadWebhookPayload({
    lead_id: "111",
    is_test: true,
    user_column_data: [{ column_id: "PHONE_NUMBER", string_value: "9811000404" }],
  });
  assert.equal(gadsTest?.triggerCall, false);
  assert.equal(gadsTest?.name, "Property Buyer");

  assert.equal(
    parseLeadWebhookPayload({
      lead_id: "222",
      user_column_data: [{ column_id: "FULL_NAME", string_value: "No Phone" }],
    }),
    null
  );
});

test("crypto rejects invalid ENCRYPTION_KEY format and missing key on decrypt", () => {
  const prevKey = process.env.ENCRYPTION_KEY;
  process.env.ENCRYPTION_KEY = "not-64-hex";
  try {
    assert.throws(() => encryptSecret("secret"));
    delete process.env.ENCRYPTION_KEY;
    assert.throws(() => decryptSecret("enc:v1:abc:def:ghi"));
  } finally {
    if (prevKey === undefined) delete process.env.ENCRYPTION_KEY;
    else process.env.ENCRYPTION_KEY = prevKey;
  }
});
