import assert from "node:assert/strict";
import test from "node:test";
import { decryptSecret, encryptSecret } from "../src/lib/security/crypto";
import { FixedWindowRateLimiter } from "../src/lib/security/rate-limit";

const TEST_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

test("encryptSecret and decryptSecret round-trip with AES-256-GCM", () => {
  const previous = process.env.ENCRYPTION_KEY;
  process.env.ENCRYPTION_KEY = TEST_KEY;
  try {
    const encrypted = encryptSecret("EAAG-super-secret-wa-token");
    assert.ok(encrypted.startsWith("enc:v1:"));
    assert.notEqual(encrypted, "EAAG-super-secret-wa-token");
    assert.equal(encryptSecret(encrypted), encrypted);
    assert.equal(decryptSecret(encrypted), "EAAG-super-secret-wa-token");
  } finally {
    if (previous === undefined) delete process.env.ENCRYPTION_KEY;
    else process.env.ENCRYPTION_KEY = previous;
  }
});

test("decryptSecret preserves legacy plaintext and rejects tampered ciphertext", () => {
  const previous = process.env.ENCRYPTION_KEY;
  process.env.ENCRYPTION_KEY = TEST_KEY;
  try {
    assert.equal(decryptSecret("legacy-plain-token"), "legacy-plain-token");
    assert.equal(decryptSecret(null), null);

    const encrypted = encryptSecret("secret-value");
    const tampered = `${encrypted.slice(0, -2)}AA`;
    assert.throws(() => decryptSecret(tampered));
  } finally {
    if (previous === undefined) delete process.env.ENCRYPTION_KEY;
    else process.env.ENCRYPTION_KEY = previous;
  }
});

test("FixedWindowRateLimiter enforces cap, resets window, and prunes keys", () => {
  const limiter = new FixedWindowRateLimiter({
    maxRequests: 2,
    windowMs: 1000,
    maxKeys: 2,
  });

  assert.equal(limiter.check("ip-1", 0).allowed, true);
  assert.equal(limiter.check("ip-1", 100).allowed, true);
  assert.equal(limiter.check("ip-1", 200).allowed, false);

  // Window reset
  assert.equal(limiter.check("ip-1", 1001).allowed, true);

  // Bounded pruning when exceeding maxKeys
  assert.equal(limiter.check("ip-2", 1100).allowed, true);
  assert.equal(limiter.check("ip-3", 1200).allowed, true);
});
