import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "../db/prisma";
import {
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from "../email/resend";
import { logger } from "../observability/logger";
import { isEmailAllowedForSignup } from "./allowlist";

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const githubClientId = process.env.GITHUB_CLIENT_ID?.trim();
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();

const isProd = process.env.NODE_ENV === "production";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const authSecret = process.env.BETTER_AUTH_SECRET?.trim();

if (isProd && !isBuildPhase && (!authSecret || authSecret.length < 32)) {
  throw new Error("BETTER_AUTH_SECRET (>= 32 chars) must be set in production.");
}

const configuredBaseUrl =
  process.env.BETTER_AUTH_URL?.trim() ||
  process.env.NEXT_PUBLIC_APP_URL?.trim() ||
  "https://orbitai.sultanx.dev";

export const auth = betterAuth({
  baseURL: configuredBaseUrl,
  secret: authSecret || "dev-only-change-before-production-32ch",
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, url }) {
      const result = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        url,
        expiresInMinutes: 60,
      });
      if (!result.sent && !result.skipped) {
        logger.error("Failed to deliver password reset email via Resend", {
          userId: user.id,
          error: result.error,
        });
      }
    },
    async onPasswordReset({ user }) {
      try {
        await sendPasswordChangedEmail({
          to: user.email,
          name: user.name,
        });
      } catch (err) {
        logger.warn("Password changed confirmation email failed", {
          userId: user.id,
          error: err instanceof Error ? err.message : "unknown",
        });
      }
    },
  },
  socialProviders: {
    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {}),
    ...(githubClientId && githubClientSecret
      ? {
          github: {
            clientId: githubClientId,
            clientSecret: githubClientSecret,
          },
        }
      : {}),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!isEmailAllowedForSignup(user.email)) {
            throw new APIError("FORBIDDEN", {
              message:
                "This OrbitAI workspace is invite-only. Contact the workspace owner to request access.",
            });
          }
          return { data: user };
        },
        after: async (user) => {
          try {
            await sendWelcomeEmail({ to: user.email, name: user.name });
          } catch (err) {
            console.warn("[auth] Welcome email failed:", err);
          }
        },
      },
    },
  },
  trustedOrigins: Array.from(
    new Set([
      "https://orbitai.sultanx.dev",
      "http://localhost:3000",
      configuredBaseUrl,
    ])
  ),
});

export function getEnabledSocialProviders() {
  return {
    google: Boolean(googleClientId && googleClientSecret),
    github: Boolean(githubClientId && githubClientSecret),
  };
}
