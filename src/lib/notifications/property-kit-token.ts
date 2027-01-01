import { createHmac, timingSafeEqual } from "node:crypto";

export interface PropertyKitTokenPayload {
  enquiryId: string;
  projectId: string;
  exp: number; // unix seconds
}

function getSigningSecret(): string {
  return (
    process.env.PROPERTY_KIT_SECRET?.trim() ||
    process.env.BETTER_AUTH_SECRET?.trim() ||
    "dev-only-property-kit-secret-change-me"
  );
}

export function signPropertyKitToken(
  payload: { enquiryId: string; projectId: string; ttlDays?: number },
  secretOverride?: string
): string {
  const exp = Math.floor(Date.now() / 1000) + (payload.ttlDays ?? 30) * 86_400;
  const full: PropertyKitTokenPayload = {
    enquiryId: payload.enquiryId,
    projectId: payload.projectId,
    exp,
  };
  const bodyB64 = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = createHmac("sha256", secretOverride ?? getSigningSecret())
    .update(bodyB64)
    .digest("base64url");
  return `${bodyB64}.${sig}`;
}

export function verifyPropertyKitToken(
  token: string | null | undefined,
  secretOverride?: string
): PropertyKitTokenPayload | null {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [bodyB64, sigB64] = parts;
  const expected = createHmac("sha256", secretOverride ?? getSigningSecret())
    .update(bodyB64)
    .digest("base64url");

  const a = Buffer.from(sigB64);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(bodyB64, "base64url").toString("utf8")
    ) as PropertyKitTokenPayload;

    if (
      !parsed?.enquiryId ||
      !parsed?.projectId ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildPropertyKitUrl(params: {
  slug: string;
  enquiryId: string;
  projectId: string;
  baseUrl?: string;
}): string {
  const base = (
    params.baseUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://orbitai.sultanx.dev"
  ).replace(/\/+$/, "");
  const token = signPropertyKitToken({
    enquiryId: params.enquiryId,
    projectId: params.projectId,
  });
  return `${base}/p/${encodeURIComponent(params.slug)}?t=${encodeURIComponent(token)}`;
}
