"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Flame, ShieldCheck } from "lucide-react";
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
      {/* Left About & Brand Panel (#202310 Olive — balanced, zero empty dead space) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#202310] p-10 text-[#F7F6F2] lg:col-span-6 lg:flex xl:p-14">
        {/* Warm orbital dawn glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-[95px]"
          style={{ background: "radial-gradient(circle, #F45B2A 0%, transparent 70%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full opacity-20 blur-[90px]"
          style={{ background: "radial-gradient(circle, #F45B2A 0%, transparent 70%)" }}
        />

        {/* Top Bar */}
        <div className="relative flex items-center justify-between">
          <Link href="/" aria-label="OrbitAI home">
            <OrbitLogo surface="dark" size="md" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#E5E3DB] transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>
        </div>

        {/* Center About OrbitAI Block + 2x2 Key Metrics Grid */}
        <div className="relative my-auto py-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FCE9DF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
            About OrbitAI
          </div>

          <h2 className="mt-4 max-w-lg font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-white xl:text-[38px]">
            A smarter first response to every{" "}
            <span className="text-[#F45B2A]">property enquiry.</span>
          </h2>
          <p className="mt-3.5 max-w-lg text-[14.5px] leading-[1.65] text-[#E5E3DB]/78">
            OrbitAI is a custom Hinglish AI calling agent built for Indian residential real estate teams. It saves Meta &amp; Google Ads enquiries first, dials automatically in ~30 seconds, scores buyer intent, and sends Digital Property Kits mid-call.
          </p>

          {/* Compact 2x2 Highlight Grid */}
          <div className="mt-7 grid grid-cols-2 gap-3">
            {[
              { value: "~30s", label: "Auto-callback after form submit" },
              { value: "09–20:45", label: "IST TRAI calling window" },
              { value: "HOT / WARM", label: "Deterministic intent scoring" },
              { value: "₹0 markup", label: "Direct provider API bills" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5"
              >
                <div className="font-display text-lg font-extrabold tracking-[-0.02em] text-white">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#E5E3DB]/65">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <ul className="mt-6 space-y-2 text-[13px] text-[#F7F6F2]/85">
            {[
              "Grounded strictly in verified property facts from your dashboard",
              "Mid-call failover: gpt-4o-mini → sarvam-105b",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#F45B2A]/20 text-[#F45B2A]">
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Compact Sample Lead Snapshot */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.05] px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#E5E3DB]/60">
                Sample Lead
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F45B2A] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-white tabular-nums">
                <Flame className="h-2.5 w-2.5" /> HOT · 95
              </span>
            </div>
            <div className="mt-1 font-display text-sm font-semibold text-white">
              Aarav Mehta{" "}
              <span className="font-mono text-[11.5px] font-normal text-[#E5E3DB]/65">
                · 3 BHK · ₹1.2 Cr
              </span>
            </div>
          </div>
          <div className="text-right font-mono text-[11px] font-medium text-[#FCE9DF]">
            Visit: Sat 4:00 PM
          </div>
        </div>
      </aside>

      {/* Right Form Column (#F7F6F2 warm paper + subtle dots + soft orange horizon glow) */}
      <main className="relative flex flex-col items-center justify-center overflow-hidden px-5 py-12 sm:px-8 lg:col-span-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 editorial-dots [mask-image:radial-gradient(ellipse_70%_70%_at_50%_45%,#000_25%,transparent_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-160px] left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full blur-[40px]"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(244, 91, 42, 0.24) 0%, rgba(252, 233, 223, 0.42) 45%, rgba(247, 246, 242, 0) 75%)",
          }}
        />

        <div className="relative z-10 w-full max-w-[440px]">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/" aria-label="OrbitAI home">
              <OrbitLogo surface="light" size="md" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#73756D] transition hover:text-[#202310]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <div className="rounded-3xl border border-[#E5E3DB] bg-white p-7 shadow-[0_24px_60px_-32px_rgba(32,35,16,0.16)] sm:p-9">
            <h1 className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-[#202310]">
              {title}
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#73756D]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#73756D]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F45B2A]" />
              Better Auth · Encrypted
            </span>
            <span className="flex items-center gap-3">
              <Link href="/privacy" className="transition hover:text-[#202310]">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-[#202310]">
                Terms
              </Link>
            </span>
          </div>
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
        Interested in a custom setup?{" "}
        <Link href="/request-access" className="font-semibold text-[#202310] underline decoration-[#F45B2A] underline-offset-4 hover:text-[#F45B2A]">
          Request access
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
    <AuthCard title="Accept invite" subtitle="Invite-only access. Sign up with your pre-approved email address.">
      <div className="mb-4 rounded-xl border border-[#E5E3DB] bg-[#F7F6F2] px-3.5 py-2.5 text-xs text-[#73756D]">
        Only emails invited by the workspace owner can create an account.
      </div>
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
          {loading ? "Creating account..." : "Create Invited Account"}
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
