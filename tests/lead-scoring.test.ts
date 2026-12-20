import test from "node:test";
import assert from "node:assert/strict";
import { pickBestLead, scoreLead } from "../src/lib/domain/lead-scoring.js";

test("scoreLead marks complete VISIT_BOOKED buyer as HOT", () => {
  const result = scoreLead({
    status: "VISIT_BOOKED",
    bhk: "3 BHK",
    budget: "1.2 Cr",
    purpose: "self_use",
    visitSlot: "Saturday 4:00 PM",
    brochureSent: true,
  });

  assert.equal(result.heat, "HOT");
  assert.ok(result.score >= 90);
});

test("scoreLead marks QUALIFIED buyer without slot as WARM", () => {
  const result = scoreLead({
    status: "QUALIFIED",
    bhk: "2 BHK",
    budget: "90 Lakh",
    purpose: "investment",
    brochureSent: true,
  });

  assert.equal(result.heat, "WARM");
  assert.ok(result.score >= 40 && result.score < 75);
});

test("scoreLead forces NOT_INTERESTED to COLD score 5", () => {
  const result = scoreLead({
    status: "NOT_INTERESTED",
    bhk: "3 BHK",
    budget: "1.5 Cr",
  });

  assert.equal(result.heat, "COLD");
  assert.equal(result.score, 5);
});

test("pickBestLead ignores opted-out leads and returns highest score", () => {
  const best = pickBestLead([
    { id: "1", status: "NOT_INTERESTED", score: 99, createdAt: "2026-12-20T10:00:00Z" },
    { id: "2", status: "QUALIFIED", score: 65, createdAt: "2026-12-20T09:00:00Z" },
    { id: "3", status: "VISIT_BOOKED", score: 95, createdAt: "2026-12-19T09:00:00Z" },
  ]);

  assert.equal(best?.id, "3");
});
