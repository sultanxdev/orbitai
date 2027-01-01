import assert from "node:assert/strict";
import test from "node:test";
import { resolveEffectiveCallConfig } from "../src/lib/config/runtime-config";
import {
  buildLlmCandidateChain,
  buildVoiceNoReasoningBody,
  classifyFailoverError,
  selectHealthySarvamKey,
  testProviderConnection,
} from "../src/lib/voice/failover";

test("resolveEffectiveCallConfig applies Env -> Workspace -> Project -> AdForm precedence", () => {
  const fromEnv = resolveEffectiveCallConfig({
    env: {
      DEFAULT_AGENT_NAME: "EnvBot",
      DEFAULT_LANGUAGE: "english",
      DEFAULT_VOICE_ID: "env_voice",
      TELEGRAM_ADMIN_CHAT_ID: "tg-env",
    },
    workspace: {},
    project: { name: "Skyline Residency" },
    adForm: null,
  });
  assert.equal(fromEnv.effectiveAgentName, "EnvBot");
  assert.equal(fromEnv.effectiveLanguage, "english");
  assert.equal(fromEnv.effectiveLanguageCode, "en-IN");
  assert.equal(fromEnv.effectiveVoiceId, "env_voice");
  assert.equal(fromEnv.alertTelegramChatId, "tg-env");
  assert.match(fromEnv.openingHook, /Skyline Residency/);

  const overridden = resolveEffectiveCallConfig({
    env: { DEFAULT_AGENT_NAME: "EnvBot", TELEGRAM_ADMIN_CHAT_ID: "tg-env" },
    workspace: {
      defaultAgentName: "Riya",
      defaultLanguage: "hinglish",
      defaultVoiceId: "priya",
      ownerAlertEmail: "owner@agency.in",
      ownerTelegramChatId: "tg-ws",
    },
    project: {
      name: "Green Valley Plots",
      agentNameOverride: "Asha",
      languageOverride: "hindi",
      salesRepEmail: "rep@agency.in",
      salesRepTelegramId: "tg-rep",
    },
    adForm: {
      openingHook: "Aapne Diwali plot offer ad par enquiry ki thi",
    },
  });
  assert.equal(overridden.effectiveAgentName, "Asha");
  assert.equal(overridden.effectiveLanguage, "hindi");
  assert.equal(overridden.effectiveLanguageCode, "hi-IN");
  assert.equal(overridden.effectiveVoiceId, "priya"); // inherits workspace default
  assert.equal(overridden.openingHook, "Aapne Diwali plot offer ad par enquiry ki thi");
  assert.equal(overridden.alertEmail, "rep@agency.in");
  assert.equal(overridden.alertTelegramChatId, "tg-rep");
});

test("buildLlmCandidateChain orders primary -> secondary -> tertiary across free-tier providers", () => {
  const chain = buildLlmCandidateChain(
    {
      google_ai: {
        primary: "g-key-1",
        secondary: "g-key-2",
        tertiary: null,
        baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
        model: "gemini-3.5-flash-lite",
        extraConfig: null,
        slots: [],
      },
      openrouter: {
        primary: "or-key-1",
        secondary: null,
        tertiary: "or-key-3",
        baseUrl: "https://openrouter.ai/api/v1",
        model: "google/gemma-4-26b-a4b-it:free",
        extraConfig: null,
        slots: [],
      },
      groq: {
        primary: "groq-key-1",
        secondary: null,
        tertiary: null,
        baseUrl: "https://api.groq.com/openai/v1",
        model: "qwen/qwen3.8-27b",
        extraConfig: null,
        slots: [],
      },
    },
    {}
  );

  assert.equal(chain.length, 5);
  assert.deepEqual(
    chain.map((c) => `${c.provider}:${c.slot}`),
    [
      "google_ai:primary",
      "openrouter:primary",
      "groq:primary",
      "google_ai:secondary",
      "openrouter:tertiary",
    ]
  );
  assert.equal(chain[1].useOpenRouterReasoningObject, true);
  assert.equal(chain[0].disableReasoning, true);
});

test("buildVoiceNoReasoningBody explicitly disables thinking tokens for voice calls", () => {
  const generic = buildVoiceNoReasoningBody({ model: "qwen/qwen3.8-27b", messages: [] });
  assert.equal(generic.reasoning_effort, "none");
  assert.equal(generic.reasoning, undefined);

  const openrouter = buildVoiceNoReasoningBody(
    { model: "google/gemma-4-26b-a4b-it:free", messages: [] },
    { useOpenRouterReasoningObject: true }
  );
  assert.equal(openrouter.reasoning_effort, "none");
  assert.deepEqual(openrouter.reasoning, { enabled: false });
});

test("classifyFailoverError marks 401/403/429/timeout as failover-eligible", () => {
  assert.equal(classifyFailoverError(new Error("HTTP 401 Unauthorized")).failoverEligible, true);
  assert.equal(classifyFailoverError(new Error("status 429 rate limit")).failoverEligible, true);
  assert.equal(classifyFailoverError(new Error("Request timed out")).failoverEligible, true);
  assert.equal(classifyFailoverError(new Error("HTTP 403 Forbidden")).failoverEligible, true);
  assert.equal(classifyFailoverError(new Error("Bad JSON syntax")).failoverEligible, false);
});

test("selectHealthySarvamKey fails over from broken primary to working secondary", async () => {
  const res = await selectHealthySarvamKey({
    keys: {
      sarvam: {
        primary: "bad-primary-key",
        secondary: "good-secondary-key",
        tertiary: null,
        extraConfig: null,
        slots: [],
      },
    },
    probeFn: async (key) =>
      key === "good-secondary-key"
        ? { ok: true }
        : { ok: false, error: "HTTP 401" },
  });

  assert.equal(res.apiKey, "good-secondary-key");
  assert.equal(res.slot, "secondary");
  assert.equal(res.failedOver, true);
});

test("testProviderConnection sends reasoning-disabled payload and reports latency", async () => {
  let capturedBody = "";
  const ok = await testProviderConnection({
    provider: "openrouter",
    apiKey: "or-test-key",
    fetchImpl: async (_url, init) => {
      capturedBody = String(init?.body ?? "");
      return new Response(JSON.stringify({ choices: [] }), { status: 200 });
    },
  });

  assert.equal(ok.ok, true);
  assert.match(capturedBody, /"reasoning_effort":"none"/);
  assert.match(capturedBody, /"reasoning":\{"enabled":false\}/);
});
