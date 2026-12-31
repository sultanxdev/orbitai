"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Flame } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";
import { authClient } from "@/lib/auth/auth-client";

export interface EnabledSocialProviders {
  google: boolean;
  github: boolean;
}

function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-[#F7F6F2] text-[#202310] selection:bg-[#FCE9DF] selection:text-[#202310] lg:grid-cols-12">
      {/* Left Brand Panel (#202310 Olive — matching OrbitAI brand system) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#202310] p-10 text-[#F7F6F2] lg:col-span-5 lg:flex xl:p-12">
        {/* Subtle warm sun glow in bottom corner */}
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full opacity-25 blur-[90px]"
          style={{ background: "radial-gradient(circle, #F45B2A 0%, transparent 70%)" }}
        />

        <div className="relative">
          <Link href="/" aria-label="OrbitAI home">
            <OrbitLogo surface="dark" size="md" />
          </Link>

          <div className="mt-10 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#FCE9DF]/70">
            IN // Real Estate Voice AI
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-white">
            A smarter first response to every{" "}
            <span className="text-[#F45B2A]">property enquiry.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#E5E3DB]/75">
            Manage live property facts, inspect scored Hinglish transcripts, trigger WhatsApp brochures, and review local calling costs in one clean console.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-[#F7F6F2]/90">
            {[
              "Meta & Google Ads form auto-callback (~30s)",
              "TRAI 09:00–20:45 IST window & after-hours queue",
              "Mid-call failover: gpt-4o-mini → sarvam-105b",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F45B2A]/20 text-[#F45B2A]">
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Sample Lead Snapshot */}
        <div className="relative mt-10 rounded-2xl border border-white/15 bg-white/[0.06] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#E5E3DB]/65">
              Sample Qualified Lead
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F45B2A] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white tabular-nums">
              <Flame className="h-3 w-3" /> HOT · 95/100
            </span>
          </div>
          <div className="mt-2.5 font-display text-sm font-semibold text-white">Aarav Mehta</div>
          <div className="mt-0.5 font-mono text-xs text-[#E5E3DB]/70">
            3 BHK · ₹1.2 Cr · Self-use
          </div>
          <div className="mt-2 text-xs text-[#FCE9DF]">Visit booked: Saturday 4:00 PM</div>
        </div>
      </aside>

      {/* Right Form Column (#F7F6F2 warm paper + subtle dots + soft orange horizon glow) */}
      <main className="relative flex flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:col-span-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 editorial-dots [mask-image:radial-gradient(ellipse_65%_65%_at_50%_45%,#000_20%,transparent_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-160px] left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full blur-[40px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(244, 91, 42, 0.28) 0%, rgba(252, 233, 223, 0.45) 45%, rgba(247, 246, 242, 0) 75%)",
          }}
        />

        <div className="relative z-10 w-full max-w-[420px]">
          <Link href="/" className="mb-6 inline-flex lg:hidden" aria-label="OrbitAI home">
            <OrbitLogo surface="light" size="md" />
          </Link>

          <div className="rounded-2xl border border-[#E5E3DB] bg-white p-7 shadow-[0_20px_50px_-28px_rgba(32,35,16,0.18)] sm:p-8">
            <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#202310]">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-[#73756D]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>

          <p className="mt-5 text-center font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#73756D]">
            Protected by Better Auth · Encrypted sessions
          </p>
        </div>
      </main>
    </div>
  );
}

function SocialButtons({ providers }: { providers: EnabledSocialProviders }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!providers.google && !providers.github) {
    return null;
  }

  const handleSocial = async (provider: "google" | "github") => {
    setBusy(provider);
    setError(null);
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed ${provider} login`);
      setBusy(null);
    }
  };

  return (
    <div className="space-y-2.5">
      {error && (
        <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-2.5 text-xs text-[#202310]">
          {error}
        </div>
      )}
      {providers.google && (
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => void handleSocial("google")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-2.5 text-sm font-medium text-[#202310] transition hover:border-[#202310]/30 hover:bg-white disabled:opacity-60"
        >
          {busy === "google" ? "Redirecting..." : "Continue with Google"}
        </button>
      )}
      {providers.github && (
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => void handleSocial("github")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-2.5 text-sm font-medium text-[#202310] transition hover:border-[#202310]/30 hover:bg-white disabled:opacity-60"
        >
          {busy === "github" ? "Redirecting..." : "Continue with GitHub"}
        </button>
      )}
      <div className="relative my-5">
        <div className="border-t border-[#E5E3DB]" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 font-mono text-[10px] font-medium uppercase tracking-wider text-[#73756D]">
          or email
        </span>
      </div>
    </div>
  );
}

export function LoginForm({
  socialProviders = { google: false, github: false },
}: {
  socialProviders?: EnabledSocialProviders;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authErr } = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/dashboard",
    });
    if (authErr) {
      setError(authErr.message || "Invalid email or password");
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to manage your Hinglish voice agent and leads.">
      <SocialButtons providers={socialProviders} />
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-2.5 text-xs font-medium text-[#202310]">
            {error}
          </div>
        )}
        <div>
          <label className="text-xs font-medium text-[#202310]">Work email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="owner@company.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#202310]">Password</label>
            <Link href="/forgot-password" className="text-xs font-medium text-[#F45B2A] hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#F45B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-[#73756D]">
        No account yet?{" "}
        <Link href="/signup" className="font-semibold text-[#202310] underline decoration-[#F45B2A] underline-offset-4 hover:text-[#F45B2A]">
          Create account
        </Link>
      </p>
    </AuthCard>
  );
}

export function SignupForm({
  socialProviders = { google: false, github: false },
}: {
  socialProviders?: EnabledSocialProviders;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authErr } = await authClient.signUp.email({
      name,
      email,
      password,
      callbackURL: "/dashboard",
    });
    if (authErr) {
      setError(authErr.message || "Could not create account");
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <AuthCard title="Create owner account" subtitle="Sign up to manage your real estate Hinglish voice AI agent.">
      <SocialButtons providers={socialProviders} />
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-2.5 text-xs font-medium text-[#202310]">
            {error}
          </div>
        )}
        <div>
          <label className="text-xs font-medium text-[#202310]">Full name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="Sultan Alam"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#202310]">Work email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="owner@company.com"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#202310]">Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#F45B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-[#73756D]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#202310] underline decoration-[#F45B2A] underline-offset-4 hover:text-[#F45B2A]">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authErr } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });
    if (authErr) {
      setError(authErr.message || "Could not send reset email");
      setLoading(false);
      return;
    }
    setSent(true);
    setLoading(false);
  };

  return (
    <AuthCard title="Reset password" subtitle="We will send a recovery link via Resend email.">
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#F45B2A]/30 bg-[#FCE9DF] p-4 text-sm text-[#202310]">
            Check your inbox at <strong>{email}</strong> for your password reset link.
          </div>
          <Link href="/login" className="block text-center text-xs font-semibold text-[#202310] hover:text-[#F45B2A]">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-2.5 text-xs font-medium text-[#202310]">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-[#202310]">Account email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="orbit-input mt-1.5"
              placeholder="owner@company.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#F45B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
          >
            {loading ? "Sending link..." : "Send Reset Link"}
          </button>
          <p className="text-center text-xs text-[#73756D]">
            <Link href="/login" className="font-medium text-[#202310] hover:text-[#F45B2A]">
              Back to Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError("Reset token is missing or invalid.");
      return;
    }
    setLoading(true);
    setError(null);
    const { error: authErr } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    if (authErr) {
      setError(authErr.message || "Reset link expired or invalid.");
      setLoading(false);
      return;
    }
    setDone(true);
    setLoading(false);
    setTimeout(() => router.push("/login"), 1200);
  };

  return (
    <AuthCard title="Choose a new password" subtitle="Enter a strong password for your OrbitAI account.">
      {done ? (
        <div className="rounded-xl border border-[#F45B2A]/30 bg-[#FCE9DF] p-4 text-sm text-[#202310]">
          Password updated. Redirecting to Sign In...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-2.5 text-xs font-medium text-[#202310]">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-[#202310]">New password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="orbit-input mt-1.5"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#F45B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
