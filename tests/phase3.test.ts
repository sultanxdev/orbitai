import { createHmac } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { verifyMetaSignature } from "../src/app/api/webhooks/meta/route";
import { parseMetaLeadgenEvents } from "../src/lib/domain/lead-webhook";
import {
  classifyLiveKitDisconnectReason,
  detectIndianCarrierIvr,
} from "../src/lib/voice/ivr-detector";

test("verifyMetaSignature validates X-Hub-Signature-256 and rejects tampered bodies", () => {
  const secret = "meta_app_secret_123";
  const body = JSON.stringify({ object: "page", entry: [] });
  const validSig = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;

  assert.equal(verifyMetaSignature(body, validSig, secret), true);
  assert.equal(verifyMetaSignature(`${body} `, validSig, secret), false);
  assert.equal(verifyMetaSignature(body, "sha256=deadbeef", secret), false);
  assert.equal(verifyMetaSignature(body, validSig, null), false);
});

test("parseMetaLeadgenEvents extracts multiple leadgen changes and ignores non-leadgen", () => {
  const events = parseMetaLeadgenEvents({
    object: "page",
    entry: [
      {
        id: "page_1",
        changes: [
          { field: "leadgen", value: { leadgen_id: "111", form_id: "f1" } },
          { field: "leadgen", value: { leadgen_id: "222", form_id: "f2", page_id: "page_2" } },
          { field: "messages", value: { leadgen_id: "999" } },
        ],
      },
    ],
  });

  assert.equal(events.length, 2);
  assert.equal(events[0].pageId, "page_1");
  assert.equal(events[1].pageId, "page_2");
  assert.equal(events[1].formId, "f2");
});

test("detectIndianCarrierIvr catches Hindi/English telecom prompts only in early call window", () => {
  assert.deepEqual(
    detectIndianCarrierIvr("Aap jis number ko call kar rahe hain woh abhi vyast hai", 5),
    { detected: true, reason: "BUSY" }
  );
  assert.deepEqual(
    detectIndianCarrierIvr("The number you are trying to call is currently switched off", 8),
    { detected: true, reason: "NO_ANSWER" }
  );
  assert.deepEqual(
    detectIndianCarrierIvr("Please leave a message after the beep", 10),
    { detected: true, reason: "VOICEMAIL" }
  );
  // Late conversation must not trigger false positive
  assert.deepEqual(
    detectIndianCarrierIvr("Mera phone switched off ho gaya tha kal", 45),
    { detected: false }
  );
});

test("classifyLiveKitDisconnectReason maps retryable SIP failures accurately", () => {
  assert.deepEqual(classifyLiveKitDisconnectReason("USER_UNAVAILABLE"), {
    retryable: true,
    reason: "NO_ANSWER",
  });
  assert.deepEqual(classifyLiveKitDisconnectReason("USER_REJECTED"), {
    retryable: true,
    reason: "BUSY",
  });
  assert.deepEqual(classifyLiveKitDisconnectReason("SIP_TRUNK_FAILURE"), {
    retryable: true,
    reason: "NO_ANSWER",
  });
  assert.equal(classifyLiveKitDisconnectReason("CLIENT_INITIATED").retryable, false);
});
