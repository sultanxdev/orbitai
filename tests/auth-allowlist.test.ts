import assert from "node:assert/strict";
import test from "node:test";
import {
  isEmailAllowedForSession,
  isEmailAllowedForSignup,
  parseAllowedEmails,
} from "../src/lib/auth/allowlist";

test("parseAllowedEmails trims, lowercases, drops blanks, and deduplicates", () => {
  assert.deepEqual(
    parseAllowedEmails(" Owner@Example.com , ,sales@example.com,owner@example.com "),
    ["owner@example.com", "sales@example.com"]
  );
  assert.deepEqual(parseAllowedEmails(""), []);
  assert.deepEqual(parseAllowedEmails(undefined), []);
});

test("isEmailAllowedForSignup enforces invite-only allowlist", () => {
  const allowedEmails = ["owner@orbitai.test", "partner@orbitai.test"];

  assert.equal(
    isEmailAllowedForSignup("OWNER@orbitai.test", { allowedEmails, isProduction: true }),
    true
  );
  assert.equal(
    isEmailAllowedForSignup("intruder@evil.test", { allowedEmails, isProduction: true }),
    false
  );
  assert.equal(
    isEmailAllowedForSignup("intruder@evil.test", { allowedEmails, isProduction: false }),
    false
  );
  assert.equal(
    isEmailAllowedForSignup("", { allowedEmails, isProduction: true }),
    false
  );
});

test("isEmailAllowedForSignup fails closed in production when ALLOWED_EMAILS is empty", () => {
  assert.equal(
    isEmailAllowedForSignup("anyone@example.com", { allowedEmails: [], isProduction: true }),
    false
  );
  assert.equal(
    isEmailAllowedForSignup("dev@example.com", { allowedEmails: [], isProduction: false }),
    true
  );
});

test("isEmailAllowedForSession revokes removed emails when allowlist is set", () => {
  assert.equal(
    isEmailAllowedForSession("owner@orbitai.test", { allowedEmails: [] }),
    true
  );
  assert.equal(
    isEmailAllowedForSession("owner@orbitai.test", { allowedEmails: ["owner@orbitai.test"] }),
    true
  );
  assert.equal(
    isEmailAllowedForSession("removed@orbitai.test", { allowedEmails: ["owner@orbitai.test"] }),
    false
  );
});
