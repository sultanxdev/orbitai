export function parseAllowedEmails(raw: string | null | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(",")) {
    const normalized = part.trim().toLowerCase();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }

  return result;
}

export function getAllowedEmailsFromEnv(
  env: Record<string, string | undefined> = process.env
): string[] {
  return parseAllowedEmails(env.ALLOWED_EMAILS);
}

/**
 * Controls whether the public /signup page and registration UI are open.
 * Defaults to closed in production unless ALLOW_SIGNUP="true".
 */
export function isSignupEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  const flag = env.ALLOW_SIGNUP?.trim().toLowerCase();
  if (flag === "true") return true;
  if (flag === "false") return false;
  return env.NODE_ENV !== "production";
}

/**
 * Checks whether an email may create a new account.
 * - If ALLOWED_EMAILS is configured, only listed emails are allowed (in all environments).
 * - If ALLOWED_EMAILS is empty, production fails closed (invite-only) while local dev/test stays usable.
 */
export function isEmailAllowedForSignup(
  email: string | null | undefined,
  options?: {
    allowedEmails?: string[];
    isProduction?: boolean;
  }
): boolean {
  const normalized = email?.trim().toLowerCase();
  if (!normalized) return false;

  const allowed = options?.allowedEmails ?? getAllowedEmailsFromEnv();
  const isProd = options?.isProduction ?? process.env.NODE_ENV === "production";

  if (allowed.length === 0) {
    return !isProd;
  }

  return allowed.includes(normalized);
}

/**
 * Checks whether an existing authenticated session may access protected routes.
 * - If ALLOWED_EMAILS is configured, enforces membership so removing an email revokes access.
 * - If ALLOWED_EMAILS is empty, keeps existing sessions valid to avoid accidental owner lockout.
 */
export function isEmailAllowedForSession(
  email: string | null | undefined,
  options?: {
    allowedEmails?: string[];
  }
): boolean {
  const normalized = email?.trim().toLowerCase();
  if (!normalized) return false;

  const allowed = options?.allowedEmails ?? getAllowedEmailsFromEnv();
  if (allowed.length === 0) {
    return true;
  }

  return allowed.includes(normalized);
}
