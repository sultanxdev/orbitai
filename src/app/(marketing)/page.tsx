import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Flame,
  Lock,
  MessageSquareText,
  Mic,
  Phone,
  PhoneCall,
  Play,
  ShieldCheck,
  Sparkles,
  Webhook,
} from "lucide-react";

const STACK_ITEMS = [
  "LiveKit WebRTC",
  "Sarvam AI",
  "Neon Postgres",
  "Cloudflare Workers",
  "Dodo Payments",
  "Resend Email",
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: Webhook,
    title: "Capture Meta & Web Leads",
    desc: "Verify webhook signatures (HMAC-SHA256 or x-api-key), normalize Indian numbers to +91, deduplicate retries, and auto-queue after-hours enquiries for 09:00 IST.",
  },
  {
    step: "02",
    icon: Mic,
    title: "Qualify in Natural Hinglish",
    desc: "Silero VAD, Sarvam saaras:v3 (codemix), and bulbul:v3 hold crisp spoken conversations grounded strictly in your verified project facts with mid-call LLM failover.",
  },
  {
    step: "03",
    icon: BarChart3,
    title: "Score, Alert & Meter Usage",
    desc: "Capture BHK, budget, purpose, and site-visit slots in real time, send WhatsApp brochures, email HOT lead alerts, record optional audio, and bill in 30-second pulses.",
  },
];

const FEATURES = [
  {
    icon: CalendarClock,
    title: "TRAI-Safe Calling + After-Hours Queue",
    desc: "Enforces the 09:00–20:45 IST window, 7-day enquiry age limit, and opt-out protection. Late-night enquiries auto-queue with capped exponential retry backoff.",
    badge: "Compliance",
    span: "lg:col-span-2",
  },
  {
    icon: Flame,
    title: "Deterministic Lead Scoring",
    desc: "Scores every buyer 0–100 from structured fields and surfaces your single best lead on top—no black-box LLM priority guesses.",
    badge: "HOT ≥ 75",
    span: "",
  },
  {
    icon: MessageSquareText,
    title: "WhatsApp Brochure & Maps Pin",
    desc: "Triggers Meta WhatsApp Cloud API templates mid-call so interested buyers immediately receive the project PDF and Google Maps location.",
    badge: "Cloud API v22",
    span: "",
  },
  {
    icon: ShieldCheck,
    title: "Encrypted Secrets & Fail-Closed Webhooks",
    desc: "AES-256-GCM encryption for stored WhatsApp tokens, Dodo webhook signature verification, Upstash Redis rate limiting, and Better Auth sessions.",
    badge: "Security",
    span: "lg:col-span-2",
  },
  {
    icon: Bot,
    title: "Mid-Call LLM Failover & Recording",
    desc: "Automatically fails over from gpt-4o-mini to sarvam-105b on timeouts. Optional LiveKit Egress records .ogg audio to R2/S3 with inline playback.",
    badge: "Reliability",
    span: "",
  },
  {
    icon: CreditCard,
    title: "30-Second Pulse Usage Billing",
    desc: "Metered per-minute billing synced to Dodo Payments with idempotent usage event IDs and one-click retry for any unsynced calls.",
    badge: "₹4 / min default",
    span: "",
  },
  {
    icon: Lock,
    title: "Live Project Knowledge Editor",
    desc: "Update pricing, configurations, amenities, SIP trunk ID, and AI persona right inside /dashboard/property—applied immediately on the next call.",
    badge: "Zero Redeploy",
    span: "",
  },
];

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#06090f] text-slate-100">
      {/* Ambient top glow + architectural grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[680px] saas-grid-bg [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_40%,transparent_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-120px] h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-[120px]"
      />

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#06090f]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-white">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-500/15 text-emerald-400 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
              <Phone className="h-4 w-4" />
            </span>
            Orbit AI
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-400 md:flex">
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <Link href="/demo" className="transition hover:text-white">
              Live Demo
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 text-sm">
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(16,185,129,0.65)] transition hover:bg-emerald-400"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative">
        {/* Split Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-20">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              Hinglish Voice AI for Indian Real Estate
            </div>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px]">
              Turn every Meta Lead Ad into a booked{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
                site visit.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-[17px]">
              Orbit AI calls fresh property enquiries over LiveKit SIP in natural Hinglish, answers strictly from your project facts, scores hot buyers, sends WhatsApp brochures, and tracks metered usage.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_32px_-8px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400"
              >
                <Play className="h-4 w-4 fill-current" />
                Try Live Browser Demo
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition hover:border-white/[0.2] hover:bg-white/[0.06]"
              >
                Owner Dashboard
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                TRAI 09:00–20:45 IST
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                180s safety cap
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                RERA-grounded facts
              </span>
            </div>
          </div>

          {/* Interactive-style Product Preview Card */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg">
              <div
                aria-hidden
                className="absolute -inset-px rounded-2xl bg-gradient-to-b from-emerald-500/30 via-white/10 to-transparent blur-[1px]"
              />
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0b1019]/95 shadow-2xl">
                {/* Preview window header */}
                <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                    <span className="ml-2 font-mono text-[11px] text-slate-400">
                      orbitai-hinglish-qualifier
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    LIVE · 01:58
                  </span>
                </div>

                {/* Live transcript sample */}
                <div className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                    <div>
                      <div className="text-xs font-semibold text-white">Aarav Mehta</div>
                      <div className="font-mono text-[11px] text-slate-400">+91 98110 00101 · Meta Lead Ad</div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-300 tabular-nums">
                      <Flame className="h-3 w-3" /> HOT · 95/100
                    </span>
                  </div>

                  {/* Waveform bars */}
                  <div className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#06090f]/80 px-4">
                    {[18, 30, 22, 40, 28, 36, 16, 32, 44, 24, 34, 20, 38, 26, 16, 30, 22].map((h, i) => (
                      <span
                        key={i}
                        className="w-1 rounded-full bg-gradient-to-t from-emerald-600/60 to-emerald-300"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>

                  <div className="space-y-2 text-[13px] leading-snug">
                    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 text-slate-200">
                      <span className="mr-1.5 font-mono text-[10px] font-semibold uppercase text-emerald-400">
                        Riya AI
                      </span>
                      Namaste Aarav ji, ye call quality ke liye record ki ja rahi hai. Kya aap 2 BHK ya 3 BHK dekh rahe hain?
                    </div>
                    <div className="ml-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-emerald-100">
                      <span className="mr-1.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
                        Buyer
                      </span>
                      Self-use ke liye 3 BHK chahiye, budget 1.2 Cr hai. Saturday 4 PM visit confirm kar do.
                    </div>
                  </div>

                  {/* Extracted fields grid */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[
                      { label: "Config", value: "3 BHK" },
                      { label: "Budget", value: "1.2 Cr" },
                      { label: "Visit", value: "Sat 4 PM" },
                    ].map((tile) => (
                      <div
                        key={tile.label}
                        className="rounded-lg border border-white/[0.06] bg-[#06090f]/80 px-3 py-2"
                      >
                        <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                          {tile.label}
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-white">{tile.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      WhatsApp brochure sent
                    </span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      2.0 min · ₹8.00 metered
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture Trust Bar */}
        <section className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
            <p className="text-center text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
              Engineered on production edge &amp; real-time infrastructure
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-9 gap-y-3">
              {STACK_ITEMS.map((item) => (
                <span key={item} className="text-sm font-semibold tracking-tight text-slate-400">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section id="workflow" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
              How it works
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              From ad click to qualified site visit in one pipeline.
            </h2>
            <p className="mt-3 text-base text-slate-400">
              No manual spreadsheet shuffling, no late-night telecaller misses, and zero unbilled minutes.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="saas-card saas-card-hover rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500">{item.step}</span>
                </div>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bento Feature Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
                Platform capabilities
              </span>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                Built like real SaaS. Guarded for Indian telephony.
              </h2>
            </div>
            <Link
              href="/demo"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
            >
              Hear it live in your browser
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => (
              <div
                key={feat.title}
                className={`saas-card saas-card-hover flex flex-col justify-between rounded-2xl p-6 ${feat.span}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-emerald-400">
                      <feat.icon className="h-4 w-4" />
                    </span>
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[15px] font-semibold tracking-tight text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Transparent Usage Pricing */}
        <section id="pricing" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="saas-card overflow-hidden rounded-3xl p-8 sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Simple metered billing
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                Pay only for connected talk time.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Every completed call is rounded to 30-second (0.5 min) pulses and synced idempotently to Dodo Payments. No bloated per-seat tiers.
              </p>
              <div className="mt-6 grid gap-2.5 text-sm text-slate-300 sm:grid-cols-2">
                {[
                  "Browser /demo sandbox included",
                  "180-second hard cost cap per call",
                  "Configurable rate in Property Data",
                  "One-click billing sync retry",
                ].map((line) => (
                  <div key={line} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    {line}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-white/[0.1] bg-[#06090f]/90 p-7 lg:mt-0 lg:min-w-[300px]">
              <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Default usage rate
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-tight text-white tabular-nums">
                  ₹4
                </span>
                <span className="text-sm text-slate-400">/ billed minute</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Rounded to 30-second pulses · Dodo Payments
              </p>
              <div className="mt-6 space-y-2.5">
                <Link
                  href="/signup"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Create Owner Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.06]"
                >
                  <PhoneCall className="h-4 w-4 text-emerald-400" />
                  Test Voice Agent Free
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/50 via-[#0b1019] to-[#0b1019] px-6 py-14 text-center sm:px-12">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[90px]"
            />
            <h2 className="relative mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Qualify your next real estate enquiry in 30 seconds.
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-sm text-slate-400 sm:text-base">
              Start with the live browser voice demo before connecting a SIP trunk or Meta webhook.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Launch Live Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
              >
                Sign in to Console
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Clean SaaS Footer */}
      <footer className="border-t border-white/[0.06] bg-[#06090f]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2 font-semibold text-white">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-500/15 text-emerald-400">
                <Phone className="h-3.5 w-3.5" />
              </span>
              Orbit AI
            </Link>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              Single-company Hinglish real estate voice AI platform built on Next.js 16, LiveKit, Sarvam AI, Neon PostgreSQL, Better Auth, Resend, Dodo Payments, and Cloudflare Workers.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Product
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><Link href="/demo" className="hover:text-white">Live Voice Demo</Link></li>
              <li><a href="#workflow" className="hover:text-white">Workflow</a></li>
              <li><a href="#features" className="hover:text-white">Features</a></li>
              <li><a href="#pricing" className="hover:text-white">Usage Pricing</a></li>
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Console
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><Link href="/dashboard" className="hover:text-white">Overview</Link></li>
              <li><Link href="/dashboard/leads" className="hover:text-white">Leads &amp; Calls</Link></li>
              <li><Link href="/dashboard/property" className="hover:text-white">Property Data</Link></li>
              <li><Link href="/dashboard/billing" className="hover:text-white">Usage &amp; Billing</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/[0.06] py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Orbit AI · Deployed at orbitai.sultanx.dev
        </div>
      </footer>
    </div>
  );
}
