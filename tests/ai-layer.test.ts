import assert from "node:assert/strict";
import test from "node:test";
import {
  assertEmbeddingDims1024,
  canFailoverEmbeddingSlots,
  embedTexts,
  l2Normalize,
  rerankSnippets,
} from "../src/lib/ai/embedding-client";
import {
  buildVoiceHeaders,
  buildVoiceRequestBody,
  classifyHealthStatus,
  executeVoiceLLMWithFailover,
  type ResolvedVoiceLLM,
} from "../src/lib/ai/llm-client";
import { isVectorSpaceCompatible } from "../src/lib/rag/search";

test("OpenRouter & Google AI Studio voice payloads explicitly disable reasoning/thinking", () => {
  const orBody = buildVoiceRequestBody("openrouter", {
    model: "google/gemma-4-26b-a4b-it:free",
    messages: [],
  });
  assert.deepEqual(orBody.reasoning, { enabled: false });
  assert.equal(orBody.reasoning_effort, undefined);

  const orHeaders = buildVoiceHeaders("openrouter");
  assert.equal(orHeaders["X-Title"], "OrbitAI");
  assert.ok(orHeaders["HTTP-Referer"]);

  const googleBody = buildVoiceRequestBody("google_ai_studio", {
    model: "gemini-3.5-flash-lite",
    messages: [],
  });
  assert.equal(googleBody.reasoning_effort, "none");
  assert.equal(googleBody.reasoning, undefined);
});

test("executeVoiceLLMWithFailover fails over PRIMARY(429) -> SECONDARY(401) -> TERTIARY(OK)", async () => {
  const chain: ResolvedVoiceLLM[] = [
    {
      credentialId: "c1",
      provider: "google_ai_studio",
      slot: "PRIMARY",
      apiKey: "k1",
      baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
      model: "gemini-3.5-flash-lite",
      headers: {},
      disableReasoning: true,
    },
    {
      credentialId: "c2",
      provider: "openrouter",
      slot: "SECONDARY",
      apiKey: "k2",
      baseUrl: "https://openrouter.ai/api/v1",
      model: "google/gemma-4-26b-a4b-it:free",
      headers: {},
      disableReasoning: true,
    },
    {
      credentialId: "c3",
      provider: "sarvam",
      slot: "TERTIARY",
      apiKey: "k3",
      baseUrl: "https://api.sarvam.ai/v1",
      model: "sarvam-105b",
      headers: {},
      disableReasoning: true,
    },
  ];

  const healthLog: Array<{ id?: string; status: string }> = [];
  const alerts: string[] = [];

  const res = await executeVoiceLLMWithFailover({
    workspaceId: "ws-test",
    chain,
    onHealth: (id, status) => healthLog.push({ id, status }),
    onAlert: (msg) => alerts.push(msg),
    invoke: async (candidate) => {
      if (candidate.slot === "PRIMARY") throw new Error("HTTP 429 rate limited");
      if (candidate.slot === "SECONDARY") throw new Error("HTTP 401 unauthorized");
      return "Namaste ji!";
    },
  });

  assert.equal(res.result, "Namaste ji!");
  assert.equal(res.used.slot, "TERTIARY");
  assert.equal(res.failedOver, true);
  assert.deepEqual(healthLog, [
    { id: "c1", status: "RATE_LIMITED" },
    { id: "c2", status: "AUTH_ERROR" },
    { id: "c3", status: "OK" },
  ]);
  assert.equal(alerts.length, 1);
  assert.match(alerts[0], /RATE_LIMITED/);
});

test("embedding asserts 1024 dims, L2-normalizes, and refuses cross-model failover", async () => {
  // Dimension assertion
  assert.throws(() => assertEmbeddingDims1024(new Array(768).fill(0.1), "bad"), /1024/);

  const normalized = l2Normalize([3, 4]);
  assert.ok(Math.abs(normalized[0] - 0.6) < 1e-6);
  assert.ok(Math.abs(normalized[1] - 0.8) < 1e-6);

  // Cross-model compatibility guard
  assert.equal(
    canFailoverEmbeddingSlots(
      { provider: "voyage", model: "voyage-4-lite" },
      { provider: "voyage", model: "voyage-4-lite" }
    ),
    true
  );
  assert.equal(
    canFailoverEmbeddingSlots(
      { provider: "voyage", model: "voyage-4-lite" },
      { provider: "google_ai_studio", model: "gemini-embedding-2" }
    ),
    false
  );

  // Verify embedTexts refuses to call incompatible SECONDARY model when PRIMARY fails
  const calledUrls: string[] = [];
  await assert.rejects(
    () =>
      embedTexts(
        "default",
        ["hello"],
        { inputType: "query" },
        {
          credentialsOverride: [
            {
              slot: "PRIMARY",
              provider: "voyage",
              apiKey: "v1",
              model: "voyage-4-lite",
            },
            {
              slot: "SECONDARY",
              provider: "google_ai_studio",
              apiKey: "g1",
              model: "gemini-embedding-2",
            },
          ],
          fetchImpl: async (url) => {
            calledUrls.push(String(url));
            return new Response("fail", { status: 401 });
          },
        }
      ),
    /Voyage HTTP 401/
  );
  assert.equal(calledUrls.length, 1);
  assert.match(calledUrls[0], /voyageai\.com/);

  // Same provider + model secondary slot DOES succeed
  const fakeVec = new Array(1024).fill(0.05);
  const ok = await embedTexts(
    "default",
    ["2 BHK price"],
    { inputType: "query" },
    {
      credentialsOverride: [
        { slot: "PRIMARY", provider: "voyage", apiKey: "bad", model: "voyage-4-lite" },
        { slot: "SECONDARY", provider: "voyage", apiKey: "good", model: "voyage-4-lite" },
      ],
      fetchImpl: async (_url, init) => {
        const auth = (init?.headers as Record<string, string>)?.Authorization || "";
        if (auth.includes("bad")) return new Response("fail", { status: 401 });
        return new Response(JSON.stringify({ data: [{ embedding: fakeVec }] }), {
          status: 200,
        });
      },
    }
  );
  assert.equal(ok.vectors[0].length, 1024);
  assert.equal(ok.provider, "voyage");

  // Vector-space mismatch helper
  assert.equal(
    isVectorSpaceCompatible(
      { provider: "voyage", model: "voyage-4-lite" },
      [{ embeddingProvider: "google_ai_studio", embeddingModel: "gemini-embedding-2" }]
    ),
    false
  );
});

test("rerankSnippets passes through original order when unconfigured", async () => {
  const docs = ["doc-a", "doc-b", "doc-c", "doc-d"];
  const ranked = await rerankSnippets("default", "price", docs, 3, {
    credentialOverride: null,
  });
  assert.deepEqual(
    ranked.map((r) => r.index),
    [0, 1, 2]
  );

  // Classify helper sanity check
  assert.equal(classifyHealthStatus({ statusCode: 429 }), "RATE_LIMITED");
  assert.equal(classifyHealthStatus({ statusCode: 403 }), "AUTH_ERROR");
  assert.equal(classifyHealthStatus({ statusCode: 200 }), "OK");
});
