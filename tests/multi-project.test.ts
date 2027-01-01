import assert from "node:assert/strict";
import test from "node:test";
import { buildProjectPrompt, isScopedDispatchMetadata } from "../src/agent/prompt";
import { isSignupEnabled } from "../src/lib/auth/allowlist";
import { calculateHomeLoanEmi } from "../src/lib/domain/emi";
import { parseMetaLeadgenEvents } from "../src/lib/domain/lead-webhook";
import { encryptSecret } from "../src/lib/security/crypto";

test("parseMetaLeadgenEvents parses native Meta webhook leadgen entries", () => {
  const events = parseMetaLeadgenEvents({
    object: "page",
    entry: [
      {
        id: "page_101",
        changes: [
          {
            field: "leadgen",
            value: {
              leadgen_id: "lg_999888",
              form_id: "form_diwali_2bhk",
              page_id: "page_101",
              created_time: 1767225600,
            },
          },
          {
            field: "feed",
            value: { leadgen_id: "ignore_me" },
          },
        ],
      },
    ],
  });

  assert.equal(events.length, 1);
  assert.equal(events[0].leadgenId, "lg_999888");
  assert.equal(events[0].formId, "form_diwali_2bhk");
  assert.equal(events[0].pageId, "page_101");
  assert.ok(events[0].createdAt);
});

test("calculateHomeLoanEmi computes accurate Indian home loan EMI", () => {
  const result = calculateHomeLoanEmi({
    propertyPriceLakhs: 100,
    downPaymentPercent: 20,
    annualInterestRate: 9,
    tenureYears: 20,
  });

  assert.equal(result.downPaymentLakhs, 20);
  assert.equal(result.loanAmountLakhs, 80);
  // 80L @ 9% for 20 yrs ≈ ₹71,978/month
  assert.ok(result.monthlyEmiInr >= 71900 && result.monthlyEmiInr <= 72100);
  assert.match(result.spokenSummary, /EMI/);
});

test("buildProjectPrompt injects opening hook, RERA, and tool guidance", () => {
  const prompt = buildProjectPrompt({
    agentName: "Priya",
    workspaceName: "Skyline Realty",
    leadName: "Rahul",
    language: "hinglish",
    openingHook: "Aapne Diwali zero-stamp-duty ad par enquiry ki thi",
    project: {
      name: "Skyline Residency",
      location: "Sohna Road, Gurgaon",
      reraId: "HARERA/GGM/2026/09",
      minPriceLakhs: 92,
      maxPriceLakhs: 145,
      bhkConfigs: ["2 BHK", "3 BHK"],
      amenities: "Clubhouse, pool",
      systemPromptExtra: "Mention limited corner units.",
    },
  });

  assert.match(prompt, /Diwali zero-stamp-duty ad/);
  assert.match(prompt, /HARERA\/GGM\/2026\/09/);
  assert.match(prompt, /search_properties/);
  assert.match(prompt, /estimate_emi/);
  assert.match(prompt, /request_human_callback/);
  assert.match(prompt, /Mention limited corner units/);
});

test("isScopedDispatchMetadata validates ID-only dispatch payload", () => {
  assert.equal(
    isScopedDispatchMetadata({
      workspaceId: "default",
      projectId: "proj_1",
      enquiryId: "enq_1",
      mode: "sip",
    }),
    true
  );
  assert.equal(isScopedDispatchMetadata({ leadName: "Aarav" }), false);
});

test("isSignupEnabled defaults false everywhere and obeys ALLOW_SIGNUP=true", () => {
  assert.equal(isSignupEnabled({}), false);
  assert.equal(isSignupEnabled({ NODE_ENV: "development" }), false);
  assert.equal(isSignupEnabled({ NODE_ENV: "production" }), false);
  assert.equal(isSignupEnabled({ NODE_ENV: "production", ALLOW_SIGNUP: "true" }), true);
  assert.equal(isSignupEnabled({ NODE_ENV: "development", ALLOW_SIGNUP: "false" }), false);
});

test("encryptSecret fails closed in production when ENCRYPTION_KEY is missing", () => {
  const prevKey = process.env.ENCRYPTION_KEY;
  const prevEnv = process.env.NODE_ENV;
  const prevPhase = process.env.NEXT_PHASE;
  delete process.env.ENCRYPTION_KEY;
  delete process.env.NEXT_PHASE;
  (process.env as Record<string, string | undefined>).NODE_ENV = "production";
  try {
    assert.throws(() => encryptSecret("sk-live-secret"), /ENCRYPTION_KEY/);
  } finally {
    if (prevKey === undefined) delete process.env.ENCRYPTION_KEY;
    else process.env.ENCRYPTION_KEY = prevKey;
    if (prevEnv === undefined) delete (process.env as Record<string, string | undefined>).NODE_ENV;
    else (process.env as Record<string, string | undefined>).NODE_ENV = prevEnv;
    if (prevPhase === undefined) delete process.env.NEXT_PHASE;
    else process.env.NEXT_PHASE = prevPhase;
  }
});
