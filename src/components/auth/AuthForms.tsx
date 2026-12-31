"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Flame, Phone } from "lucide-react";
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
    <div className="grid min-h-screen bg-[#06090f] text-slate-100 lg:grid-cols-12">
      {/* Left Brand Panel (desktop SaaS split view) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-[#080d16] p-10 lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 saas-grid-bg [mask-image:radial-gradient(ellipse_90%_80%_at_20%_10%,#000_25%,transparent_100%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-[-80px] top-[-60px] h-80 w-80 rounded-full bg-emerald-500/12 blur-[100px]"
        />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-white">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-500/15 text-emerald-400">
              <Phone className="h-4 w-4" />
            </span>
            Orbit AI
          </Link>

          <h2 className="mt-10 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white">
            Every enquiry qualified in natural Hinglish.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Manage live property facts, inspect scored transcripts, trigger WhatsApp brochures, and track metered calling minutes in one focused console.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            {[
              "TRAI 09:00–20:45 IST window & after-hours queue",
              "Mid-call failover: gpt-4o-mini → sarvam-105b",
              "AES-256-GCM encrypted WhatsApp credentials",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Mini Lead Snapshot */}
        <div className="relative mt-10 rounded-2xl border border-white/[0.08] bg-[#0b1019]/90 p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Sample Qualified Lead
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300 tabular-nums">
              <Flame className="h-3 w-3" /> HOT · 95/100
            </span>
          </div>
          <div className="mt-2.5 text-sm font-semibold text-white">Aarav Mehta</div>
          <div className="mt-0.5 font-mono text-xs text-slate-400">3 BHK · ₹1.2 Cr · Self-use</div>
          <div className="mt-2 text-xs text-emerald-300">Visit booked: Saturday 4:00 PM</div>
        </div>
      </aside>

      {/* Right Form Column */}
      <main className="relative flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-white lg:hidden">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-500/15 text-emerald-400">
              <Phone className="h-4 w-4" />
            </span>
            Orbit AI
          </Link>

          <div className="saas-card rounded-2xl p-7 shadow-2xl sm:p-8">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">{title}</h1>
            <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-500">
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
        <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 p-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}
      {providers.google && (
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => void handleSocial("google")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.08] disabled:opacity-60"
        >
          {busy === "google" ? "Redirecting..." : "Continue with Google"}
        </button>
      )}
      {providers.github && (
        <button
          type="button"
          disabled={Boolean(busy)}
          onClick={() => void handleSocial("github")}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.08] disabled:opacity-60"
        >
          {busy === "github" ? "Redirecting..." : "Continue with GitHub"}
        </button>
      )}
      <div className="relative my-5">
        <div className="border-t border-white/[0.08]" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0d1320] px-3 text-[11px] font-medium uppercase tracking-wider text-slate-500">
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
          <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 p-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
        <div>
          <label className="text-xs font-medium text-slate-300">Work email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="saas-input mt-1.5"
            placeholder="owner@company.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-300">Password</label>
            <Link href="/forgot-password" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="saas-input mt-1.5"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400">
        No account yet?{" "}
        <Link href="/signup" className="font-semibold text-emerald-400 hover:text-emerald-300">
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
          <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 p-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
        <div>
          <label className="text-xs font-medium text-slate-300">Full name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="saas-input mt-1.5"
            placeholder="Sultan Alam"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-300">Work email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="saas-input mt-1.5"
            placeholder="owner@company.com"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-300">Password (min 8 chars)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="saas-input mt-1.5"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-emerald-400 hover:text-emerald-300">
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
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4 text-sm text-emerald-200">
            Check your inbox at <strong>{email}</strong> for your password reset link.
          </div>
          <Link href="/login" className="block text-center text-xs font-semibold text-emerald-400 hover:text-emerald-300">
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 p-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-slate-300">Account email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="saas-input mt-1.5"
              placeholder="owner@company.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading ? "Sending link..." : "Send Reset Link"}
          </button>
          <p className="text-center text-xs text-slate-400">
            <Link href="/login" className="text-emerald-400 hover:text-emerald-300">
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
    <AuthCard title="Choose a new password" subtitle="Enter a strong password for your Orbit AI account.">
      {done ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4 text-sm text-emerald-200">
          Password updated. Redirecting to Sign In...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 p-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-slate-300">New password (min 8 chars)</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="saas-input mt-1.5"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
