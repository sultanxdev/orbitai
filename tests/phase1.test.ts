import assert from "node:assert/strict";
import test from "node:test";
import { handleAccessRequestSubmission } from "../src/lib/access-requests/service";
import { sendTelegramAlert } from "../src/lib/notifications/telegram";
import { createLogger } from "../src/lib/observability/logger";
import { encryptSecret } from "../src/lib/security/crypto";

test("encryptSecret throws in production for both missing and invalid ENCRYPTION_KEY", () => {
  const prevKey = process.env.ENCRYPTION_KEY;
  const prevEnv = process.env.NODE_ENV;
  const prevPhase = process.env.NEXT_PHASE;
  delete process.env.NEXT_PHASE;
  (process.env as Record<string, string | undefined>).NODE_ENV = "production";

  try {
    delete process.env.ENCRYPTION_KEY;
    assert.throws(() => encryptSecret("prod-secret"), /ENCRYPTION_KEY/);

    process.env.ENCRYPTION_KEY = "too-short-invalid";
    assert.throws(() => encryptSecret("prod-secret"), /64-character hex/);
  } finally {
    if (prevKey === undefined) delete process.env.ENCRYPTION_KEY;
    else process.env.ENCRYPTION_KEY = prevKey;
    if (prevEnv === undefined) delete (process.env as Record<string, string | undefined>).NODE_ENV;
    else (process.env as Record<string, string | undefined>).NODE_ENV = prevEnv;
    if (prevPhase === undefined) delete process.env.NEXT_PHASE;
    else process.env.NEXT_PHASE = prevPhase;
  }
});

test("handleAccessRequestSubmission saves valid payload and fires Telegram + Resend", async () => {
  const events: string[] = [];
  const res = await handleAccessRequestSubmission(
    {
      name: "Rohan Sharma",
      phone: "+919811000999",
      email: "rohan@skyline.in",
      companyName: "Skyline Realty",
      city: "Gurgaon",
      monthlyLeadVolume: "100–500 / month",
      notes: "Need Hinglish agent for 2 active projects",
    },
    {
      save: async (data) => {
        events.push(`save:${data.companyName}`);
        return { id: "req_123" };
      },
      sendTelegram: async (msg) => {
        events.push(`tg:${msg.includes("Skyline Realty")}`);
      },
      sendEmail: async (data) => {
        events.push(`email:${data.email}`);
      },
    }
  );

  assert.equal(res.status, 201);
  assert.deepEqual(res.body, { ok: true, id: "req_123" });
  assert.deepEqual(events, ["save:Skyline Realty", "tg:true", "email:rohan@skyline.in"]);
});

test("handleAccessRequestSubmission silently ignores honeypot and rejects invalid payloads", async () => {
  let touched = false;
  const spam = await handleAccessRequestSubmission(
    {
      name: "Bot",
      phone: "+919811000111",
      email: "bot@spam.example",
      companyName: "Spam Co",
      website: "https://spam.example",
    },
    {
      save: async () => {
        touched = true;
        return { id: "never" };
      },
      sendTelegram: async () => {
        touched = true;
      },
      sendEmail: async () => {
        touched = true;
      },
    }
  );

  assert.equal(spam.status, 200);
  assert.equal(touched, false);

  const bad = await handleAccessRequestSubmission(
    { name: "A", email: "not-an-email" },
    {
      save: async () => ({ id: "never" }),
      sendTelegram: async () => undefined,
      sendEmail: async () => undefined,
    }
  );
  assert.equal(bad.status, 400);
});

test("sendTelegramAlert skips cleanly when unconfigured and posts to Bot API with TELEGRAM_ADMIN_CHAT_ID", async () => {
  const prevTok = process.env.TELEGRAM_BOT_TOKEN;
  const prevChat = process.env.TELEGRAM_ADMIN_CHAT_ID;
  delete process.env.TELEGRAM_BOT_TOKEN;
  delete process.env.TELEGRAM_ADMIN_CHAT_ID;

  try {
    const skipped = await sendTelegramAlert("test message");
    assert.equal(skipped.sent, false);
    assert.equal(skipped.skipped, true);

    process.env.TELEGRAM_BOT_TOKEN = "123:abc";
    process.env.TELEGRAM_ADMIN_CHAT_ID = "999888";

    let capturedUrl = "";
    let capturedBody = "";
    const ok = await sendTelegramAlert("Hello OrbitAI", {
      fetchImpl: async (input, init) => {
        capturedUrl = String(input);
        capturedBody = String(init?.body ?? "");
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      },
    });

    assert.equal(ok.sent, true);
    assert.equal(capturedUrl, "https://api.telegram.org/bot123:abc/sendMessage");
    assert.match(capturedBody, /"chat_id":"999888"/);
    assert.match(capturedBody, /"text":"Hello OrbitAI"/);
  } finally {
    if (prevTok === undefined) delete process.env.TELEGRAM_BOT_TOKEN;
    else process.env.TELEGRAM_BOT_TOKEN = prevTok;
    if (prevChat === undefined) delete process.env.TELEGRAM_ADMIN_CHAT_ID;
    else process.env.TELEGRAM_ADMIN_CHAT_ID = prevChat;
  }
});

test("createLogger emits structured JSON with correlation IDs", () => {
  const prevLog = console.log;
  const lines: string[] = [];
  console.log = (line: string) => lines.push(String(line));
  try {
    const log = createLogger({ requestId: "req-1", enquiryId: "enq-2", roomName: "room-3" });
    log.info("Call dispatched", { callId: "call-4" });
  } finally {
    console.log = prevLog;
  }

  assert.equal(lines.length, 1);
  const parsed = JSON.parse(lines[0]) as Record<string, unknown>;
  assert.equal(parsed.level, "info");
  assert.equal(parsed.msg, "Call dispatched");
  assert.equal(parsed.requestId, "req-1");
  assert.equal(parsed.enquiryId, "enq-2");
  assert.equal(parsed.roomName, "room-3");
  assert.equal(parsed.callId, "call-4");
});
