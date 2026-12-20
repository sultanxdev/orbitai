import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBilledMinutes,
  isLeadWithinSevenDays,
  isWithinIstCallingWindow,
  normalizeIndianPhone,
} from "../src/lib/domain/time-guard.js";

test("isWithinIstCallingWindow enforces 09:00-20:45 IST", () => {
  assert.equal(isWithinIstCallingWindow(new Date("2026-12-20T03:30:00Z")), true);
  assert.equal(isWithinIstCallingWindow(new Date("2026-12-20T15:14:00Z")), true);
  assert.equal(isWithinIstCallingWindow(new Date("2026-12-20T15:15:00Z")), false);
  assert.equal(isWithinIstCallingWindow(new Date("2026-12-20T03:29:00Z")), false);
});

test("isLeadWithinSevenDays enforces 7-day TRAI window", () => {
  const now = new Date("2026-12-20T10:00:00Z");
  assert.equal(isLeadWithinSevenDays(new Date("2026-12-13T10:00:00Z"), now), true);
  assert.equal(isLeadWithinSevenDays(new Date("2026-12-13T09:59:59Z"), now), false);
});

test("normalizeIndianPhone handles common formats", () => {
  assert.equal(normalizeIndianPhone("9811000101"), "+919811000101");
  assert.equal(normalizeIndianPhone("09811000101"), "+919811000101");
  assert.equal(normalizeIndianPhone("+91 98110-00101"), "+919811000101");
  assert.equal(normalizeIndianPhone("555"), null);
});

test("calculateBilledMinutes rounds to 30-second pulses", () => {
  assert.equal(calculateBilledMinutes(0), 0);
  assert.equal(calculateBilledMinutes(20), 0.5);
  assert.equal(calculateBilledMinutes(60), 1);
  assert.equal(calculateBilledMinutes(75), 1.5);
});
