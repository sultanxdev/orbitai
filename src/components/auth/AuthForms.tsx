"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F7F6F2] text-[#202310] selection:bg-[#FCE9DF] selection:text-[#202310]">
      {/* Subtle architectural dots + warm orange horizon glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 editorial-dots opacity-60 [mask-image:radial-gradient(ellipse_65%_65%_at_50%_40%,#000_25%,transparent_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-180px] left-1/2 h-[420px] w-[860px] -translate-x-1/2 rounded-full blur-[48px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(244, 91, 42, 0.20) 0%, rgba(252, 233, 223, 0.45) 45%, rgba(247, 246, 242, 0) 76%)",
        }}
      />

      {/* Minimal Top Navigation */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1120px] items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" aria-label="OrbitAI home">
          <OrbitLogo surface="light" size="md" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DB] bg-white/85 px-4 py-1.5 text-xs font-medium text-[#202310] backdrop-blur-sm transition hover:border-[#202310]/30 hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to site
        </Link>
      </header>

      {/* Centered Auth Card */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-16 pt-4 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="rounded-3xl border border-[#E5E3DB] bg-white p-7 shadow-[0_28px_70px_-34px_rgba(32,35,16,0.18)] sm:p-9">
            <h1 className="font-display text-[25px] font-extrabold tracking-[-0.03em] text-[#202310]">
              {title}
            </h1>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#73756D]">
              {subtitle}
            </p>
            <div className="mt-6">{children}</div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] text-[#73756D]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-[#202310]/60" />
              Encrypted session
            </span>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="transition hover:text-[#202310]">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-[#202310]">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function PasswordInput({
  value,
  onChange,
  placeholder = "••••••••",
  minLength,
  required = true,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  minLength?: number;
  required?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative mt-1.5">
      <input
        type={visible ? "text" : "password"}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="orbit-input pr-10"
        placeholder={placeholder}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#73756D] transition hover:text-[#202310]"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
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
    <AuthCard
      title="Sign in to OrbitAI"
      subtitle="Access your organization's workspace and leads."
    >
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
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="name@company.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#202310]">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#F45B2A] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput value={password} onChange={setPassword} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-[#F45B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
      <p className="mt-6 border-t border-[#E5E3DB] pt-5 text-center text-xs text-[#73756D]">
        New to OrbitAI?{" "}
        <Link
          href="/request-access"
          className="font-semibold text-[#202310] underline decoration-[#F45B2A] underline-offset-4 hover:text-[#F45B2A]"
        >
          Request a demo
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
    <AuthCard
      title="Accept invite"
      subtitle="Create your account using your invited work email."
    >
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
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="Rohan Sharma"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#202310]">Work email</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="orbit-input mt-1.5"
            placeholder="name@company.com"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-[#202310]">
            Password (min 8 chars)
          </label>
          <PasswordInput value={password} onChange={setPassword} minLength={8} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full rounded-xl bg-[#F45B2A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e04c1d] disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>
      <p className="mt-6 border-t border-[#E5E3DB] pt-5 text-center text-xs text-[#73756D]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#202310] underline decoration-[#F45B2A] underline-offset-4 hover:text-[#F45B2A]"
        >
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
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const sendLink = async () => {
    setLoading(true);
    setError(null);
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/reset-password`
        : "/reset-password";

    const { error: authErr } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo,
    });
    if (authErr) {
      setError(authErr.message || "Could not send reset email. Please try again.");
      setLoading(false);
      return;
    }
    setSent(true);
    setCooldown(30);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendLink();
  };

  return (
    <AuthCard
      title={sent ? "Check your email" : "Reset password"}
      subtitle={
        sent
          ? "If an account exists for that email, a password reset link is on its way."
          : "Enter your work email and we'll send you a reset link."
      }
    >
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E5E3DB] bg-[#F7F6F2] p-4 text-sm leading-relaxed text-[#202310]">
            Sent to <strong>{email}</strong>. Links expire in <strong>60 minutes</strong> — check your Spam or Promotions folder if you don&apos;t see it right away.
          </div>
          {error && (
            <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-2.5 text-xs font-medium text-[#202310]">
              {error}
            </div>
          )}
          <button
            type="button"
            disabled={loading || cooldown > 0}
            onClick={() => void sendLink()}
            className="w-full rounded-xl border border-[#E5E3DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#202310] transition hover:border-[#202310]/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Sending..."
              : cooldown > 0
                ? `Resend link in ${cooldown}s`
                : "Resend reset link"}
          </button>
          <p className="text-center text-xs text-[#73756D]">
            <Link
              href="/login"
              className="font-semibold text-[#202310] hover:text-[#F45B2A]"
            >
              Back to Sign In
            </Link>
          </p>
        </div>
      ) : (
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
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="orbit-input mt-1.5"
              placeholder="name@company.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#202310] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c3017] disabled:opacity-60"
          >
            {loading ? "Sending link..." : "Send Reset Link"}
          </button>
          <p className="text-center text-xs text-[#73756D]">
            <Link
              href="/login"
              className="font-medium text-[#202310] hover:text-[#F45B2A]"
            >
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
  const urlError = params.get("error") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const isInvalidLink = Boolean(urlError) || !token;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isInvalidLink) {
      setError("Reset link is missing or expired. Request a new one below.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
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
    setTimeout(() => router.push("/login"), 1800);
  };

  if (isInvalidLink) {
    return (
      <AuthCard
        title="Reset link expired"
        subtitle="This password reset link is invalid or has already been used."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[#F45B2A]/35 bg-[#FCE9DF] p-3.5 text-xs leading-relaxed text-[#202310]">
            For your security, password reset links expire after 60 minutes and work only once.
          </div>
          <Link
            href="/forgot-password"
            className="block w-full rounded-xl bg-[#202310] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#2c3017]"
          >
            Request a new reset link
          </Link>
          <p className="text-center text-xs text-[#73756D]">
            <Link href="/login" className="font-medium text-[#202310] hover:text-[#F45B2A]">
              Back to Sign In
            </Link>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Enter a strong password for your OrbitAI account."
    >
      {done ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E5E3DB] bg-[#F7F6F2] p-4 text-sm text-[#202310]">
            Password updated and older sessions signed out. Redirecting to Sign In...
          </div>
          <Link
            href="/login"
            className="block w-full rounded-xl bg-[#202310] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#2c3017]"
          >
            Go to Sign In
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
            <label className="text-xs font-medium text-[#202310]">
              New password (min 8 chars)
            </label>
            <PasswordInput value={password} onChange={setPassword} minLength={8} />
          </div>
          <div>
            <label className="text-xs font-medium text-[#202310]">
              Confirm new password
            </label>
            <PasswordInput
              value={confirmPassword}
              onChange={setConfirmPassword}
              minLength={8}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#202310] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c3017] disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
