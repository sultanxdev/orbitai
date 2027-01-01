import { createHmac, timingSafeEqual } from "node:crypto";

export function timingSafeEquals(aValue: string, bValue: string): boolean {
  const a = Buffer.from(aValue);
  const b = Buffer.from(bValue);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string | null
): boolean {
  if (!secret || !signatureHeader) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  return timingSafeEquals(expected, signatureHeader);
}
