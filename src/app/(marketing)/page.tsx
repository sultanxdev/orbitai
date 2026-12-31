import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Database,
  Flame,
  Gauge,
  MessageSquareText,
  Mic,
  Phone,
  PhoneCall,
  Play,
  Server,
  ShieldCheck,
  Webhook,
} from "lucide-react";

const STACK_ITEMS = [
  "Next.js 16",
  "LiveKit (Cloud & VPS)",
  "Sarvam AI",
  "PostgreSQL + Prisma",
  "Meta & Google Ads",
  "Cloudflare Workers",
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Webhook,
    title: "Ad Form Submitted",
    desc: "A homebuyer submits your Meta Lead Ad, Google Ads Lead Form, or website enquiry form with their name and phone number.",
  },
  {
    step: "02",
    icon: Database,
    title: "Saved & Guard-Checked",
    desc: "The webhook verifies the signature, normalizes the number to +91, prevents duplicates, saves the lead to PostgreSQL, and checks TRAI hours.",
  },
  {
    step: "03",
    icon: PhoneCall,
    title: "Auto-Call Within 30 Seconds",
    desc: "The Hinglish voice AI dials the buyer immediately via LiveKit SIP (or queues after-hours leads for 09:00 IST) and qualifies intent naturally.",
  },
  {
    step: "04",
    icon: Flame,
    title: "Hot Lead & Visit Booked",
    desc: "Extracts BHK, budget, purpose, and visit slot, scores Hot/Warm/Cold (0–100), sends the WhatsApp brochure, and updates your dashboard.",
  },
];

const FEATURES = [
  {
    icon: CalendarClock,
    title: "TRAI-Safe Calling & After-Hours Queue",
    desc: "Enforces the 09:00–20:45 IST calling window, 7-day enquiry age limit, and instant opt-out blocking. Evening enquiries auto-queue for 09:00 IST with retry backoff.",
    badge: "Compliance",
    span: "lg:col-span-2",
  },
  {
    icon: Flame,
    title: "Deterministic Hot Lead Scoring",
    desc: "Scores every enquiry 0–100 from structured signals (status, BHK, budget, purpose, visit slot) and surfaces the best lead right on top.",
    badge: "HOT ≥ 75",
    span: "",
  },
  {
    icon: MessageSquareText,
    title: "WhatsApp Brochure & Maps Pin",
    desc: "Triggers Meta WhatsApp Cloud API templates mid-call so interested buyers receive the project PDF and Google Maps pin instantly.",
    badge: "Cloud API v22",
    span: "",
  },
  {
    icon: Server,
    title: "LiveKit Cloud for Testing, Self-Hosted VPS for Production",
    desc: "Zero code change to switch from LiveKit Cloud free tier during testing to your own self-hosted LiveKit VPS in production—just update LIVEKIT_URL.",
    badge: "Hybrid Infra",
    span: "lg:col-span-2",
  },
  {
    icon: Bot,
    title: "Mid-Call LLM Failover & Recording",
    desc: "Automatically fails over from gpt-4o-mini to sarvam-105b if an LLM times out. Optional LiveKit Egress records .ogg audio to R2/S3.",
    badge: "Reliability",
    span: "",
  },
  {
    icon: ShieldCheck,
    title: "Encrypted Secrets & Webhook Security",
    desc: "AES-256-GCM encryption for stored WhatsApp tokens, HMAC-SHA256 Meta verification, Google Ads key check, and Better Auth login.",
    badge: "Security",
    span: "",
  },
  {
    icon: Gauge,
    title: "Local Usage & Call Cost Tracker",
    desc: "Tracks exact connected minutes (30-second pulses) and estimated INR spend in PostgreSQL—no payment gateway required.",
    badge: "Cost Safety",
    span: "",
  },
];

const FAQS = [
  {
    q: "How do Meta Ads and Google Ads forms connect to Orbit AI?",
    a: "Point your Meta Lead Ads webhook, Google Ads Lead Form Extension webhook (user_column_data format), or website form to /api/webhooks/leads (or /api/webhooks/meta). Every payload is authenticated with your rotating x-api-key, google_key, or Meta HMAC-SHA256 signature.",
  },
  {
    q: "What happens in the first 30 seconds after someone fills the form?",
    a: "The lead is immediately saved in Neon PostgreSQL first so nothing is ever lost. Next, the system verifies the phone number, duplicate ID, prior opt-out status, 7-day enquiry age, and 09:00–20:45 IST window, then dispatches the LiveKit SIP outbound call right away so the buyer's phone rings within ~30 seconds. After-hours enquiries auto-queue for 09:00 IST.",
  },
  {
    q: "Why use LiveKit Cloud for testing and self-hosted LiveKit for production?",
    a: "LiveKit Cloud lets you test browser demos and early SIP calls quickly with zero server setup. For real high-volume client conversations, pointing LIVEKIT_URL to a self-hosted LiveKit instance on a VPS lowers per-minute infrastructure costs and gives full media control.",
  },
  {
    q: "Is there a payment gateway like Dodo Payments in this system?",
    a: "No. This is built as a custom Hinglish AI calling agent for a single real estate business—not a multi-tenant billing SaaS. The dashboard tracks call minutes and estimated API/telephony cost locally in PostgreSQL without charging cards. Multi-tenant billing can be added later if you scale to 10–15+ clients.",
  },
  {
    q: "How does the AI avoid making up prices, EMI plans, or fake promises?",
    a: "Every call hydrates verified facts directly from your CompanyProfile table edited in /dashboard/property (company name, location, pricing, configurations, amenities). The system prompt forbids markdown, emojis, hidden discounts, or exact loan EMIs and routes payment questions to a human advisor.",
  },
  {
    q: "How do you handle TRAI calling rules and opt-outs?",
    a: "Outbound calling is strictly limited to 09:00–20:45 IST and enquiries <= 7 days old. Every call discloses recording in the opening line. If a buyer says 'not interested', 'wrong number', or 'mat call karo', the agent calls end_call, marks the lead NOT_INTERESTED (score 5, COLD), and blocks future auto-dials to that number.",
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

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#06090f]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-500/15 text-emerald-400 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
              <Phone className="h-4 w-4" />
            </span>
            Orbit AI
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-400 md:flex">
            <a href="#how-it-works" className="transition hover:text-white">
              How it works
            </a>
            <a href="#demo" className="transition hover:text-white">
              Demo
            </a>
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a href="#faq" className="transition hover:text-white">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 text-sm">
            <Link
              href="/login"
              className="rounded-lg px-3 py-1.5 font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(16,185,129,0.65)] transition hover:bg-emerald-400"
            >
              Try Demo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:px-6 lg:pb-20 lg:pt-24">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            Custom Hinglish Voice AI Agent for Real Estate
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[60px]">
            Every Meta &amp; Google Ads lead called in{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
              30 seconds.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-[18px]">
            When a homebuyer submits your ad form, Orbit AI saves the enquiry, dials the number automatically in natural Hinglish, identifies hot buyers vs. casual inquiries, sends WhatsApp brochures, and logs transcripts to your owner dashboard.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_32px_-8px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400"
            >
              <Play className="h-4 w-4 fill-current" />
              Try Live Voice Demo
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3 text-sm font-semibold text-white transition hover:border-white/[0.2] hover:bg-white/[0.06]"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Meta &amp; Google Ads webhooks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              TRAI 09:00–20:45 IST compliant
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              LiveKit Cloud &amp; self-hosted VPS ready
            </span>
          </div>
        </section>

        {/* Architecture Strip */}
        <section className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
            <p className="text-center text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
              Built with production real-time &amp; web architecture
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-9 gap-y-3">
              {STACK_ITEMS.map((item) => (
                <span key={item} className="text-sm font-semibold tracking-tight text-slate-400">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
              How it works
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              From ad form submission to hot lead in four steps.
            </h2>
            <p className="mt-3 text-base text-slate-400">
              Designed for one real estate team&apos;s live ad funnel—zero lost leads, zero delayed callbacks.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="saas-card saas-card-hover rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500">{item.step}</span>
                </div>
                <h3 className="mt-5 text-[15px] font-semibold tracking-tight text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Demo Section */}
        <section id="demo" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="saas-card overflow-hidden rounded-3xl p-6 sm:p-10">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  <Mic className="h-3.5 w-3.5" />
                  Interactive browser sandbox
                </span>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                  Hear the Hinglish AI agent live before dialing real buyers.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                  Test a real 3-minute voice call directly in your browser using LiveKit Cloud. Ask about 2 BHK / 3 BHK pricing, book a site visit, or say &ldquo;not interested&rdquo; to see instant opt-out handling and real-time lead scoring.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                  {[
                    "Live Hinglish transcript streamed over data channel",
                    "Real-time BHK, budget, purpose & visit slot extraction",
                    "Instant HOT / WARM / COLD score updates",
                    "No phone number or SIP trunk needed to test",
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      {line}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Launch Live Demo
                  </Link>
                  <Link
                    href="/dashboard/leads"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.06]"
                  >
                    <BarChart3 className="h-4 w-4 text-slate-400" />
                    View Scored Leads
                  </Link>
                </div>
              </div>

              {/* Preview Window */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#06090f]/95 shadow-2xl">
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

                  <div className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
                      <div>
                        <div className="text-xs font-semibold text-white">Aarav Mehta</div>
                        <div className="font-mono text-[11px] text-slate-400">
                          +91 98110 00101 · Meta Lead Ad
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-300 tabular-nums">
                        <Flame className="h-3 w-3" /> HOT · 95/100
                      </span>
                    </div>

                    <div className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#0b1019] px-4">
                      {[18, 30, 22, 42, 28, 36, 16, 32, 46, 24, 34, 20, 40, 26, 16, 30, 22, 34].map(
                        (h, i) => (
                          <span
                            key={i}
                            className="w-1 rounded-full bg-gradient-to-t from-emerald-600/60 to-emerald-300"
                            style={{ height: `${h}%` }}
                          />
                        )
                      )}
                    </div>

                    <div className="space-y-2 text-[13px] leading-snug">
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 text-slate-200">
                        <span className="mr-1.5 font-mono text-[10px] font-semibold uppercase text-emerald-400">
                          Riya AI
                        </span>
                        Namaste Aarav ji, main Riya bol rahi hoon Skyline Properties se. Ye call quality ke liye record ho rahi hai. Kya aap 2 BHK ya 3 BHK dekh rahe hain?
                      </div>
                      <div className="ml-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-emerald-100">
                        <span className="mr-1.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
                          Buyer
                        </span>
                        Self-use ke liye 3 BHK chahiye, budget 1.2 Cr hai. Saturday 4 PM visit book kar do.
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {[
                        { label: "Config", value: "3 BHK" },
                        { label: "Budget", value: "1.2 Cr" },
                        { label: "Visit", value: "Sat 4 PM" },
                      ].map((tile) => (
                        <div
                          key={tile.label}
                          className="rounded-lg border border-white/[0.06] bg-[#0b1019] px-3 py-2"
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
                        WhatsApp brochure triggered
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        2.0 min · Est. ₹8.00
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
              Platform features
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Production engineering for real-world Indian property calls.
            </h2>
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

        {/* About & Architecture Strategy */}
        <section id="about" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="saas-card rounded-3xl p-8 lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
                <Building2 className="h-3.5 w-3.5" />
                About Orbit AI
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-white">
                Focused custom AI agent today. Ready to scale later.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Orbit AI is built specifically as a single-company Hinglish AI calling agent—not a bloated multi-tenant SaaS. It solves one concrete problem for Indian real estate teams: calling every Meta and Google Ads form submission quickly, filtering serious buyers from casual enquiries, and putting qualified site visits straight into the owner&apos;s dashboard.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                The codebase keeps authentication, role-ready layouts, encrypted secrets, distributed rate limiting, and clean PostgreSQL schemas intact so it serves both as a production client system and a strong full-stack AI engineering showcase—ready to expand into multi-tenant SaaS only when client count reaches 10–15+.
              </p>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="saas-card flex-1 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Testing Environment
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                    LiveKit Cloud
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  Fast browser `/demo` calls and initial SIP testing on LiveKit Cloud free tier—zero VPS setup required during iteration.
                </p>
              </div>
              <div className="saas-card flex-1 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                    Production Environment
                  </span>
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-sky-300">
                    Self-Hosted VPS
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  Switch to your own self-hosted LiveKit server + Docker voice worker on a VPS for real high-volume conversations—just swap <code className="font-mono text-xs text-slate-200">LIVEKIT_URL</code>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:pb-24">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
              FAQ
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm text-slate-400 sm:text-base">
              Straight answers on webhooks, 30-second calling, self-hosting, and compliance.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group saas-card rounded-2xl px-6 py-4 transition open:border-emerald-500/25"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180 group-open:text-emerald-400" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.a}</p>
              </details>
            ))}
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
              Never let a fresh property enquiry go cold.
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-sm text-slate-400 sm:text-base">
              Test the Hinglish AI voice agent in your browser right now or sign in to inspect the owner dashboard.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Play className="h-4 w-4 fill-current" />
                Try Live Voice Demo
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.08]"
              >
                Sign in to Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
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
              Custom Hinglish AI calling agent for real estate lead qualification—Meta &amp; Google Ads webhooks, LiveKit Cloud testing, self-hosted VPS production, Sarvam AI, and Neon PostgreSQL.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Explore
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li><a href="#how-it-works" className="hover:text-white">How it works</a></li>
              <li><a href="#demo" className="hover:text-white">Live Demo</a></li>
              <li><a href="#features" className="hover:text-white">Features</a></li>
              <li><a href="#about" className="hover:text-white">About</a></li>
              <li><a href="#faq" className="hover:text-white">FAQ</a></li>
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
              <li><Link href="/dashboard/billing" className="hover:text-white">Usage &amp; Costs</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/[0.06] py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Orbit AI · Custom Real Estate Voice AI Agent
        </div>
      </footer>
    </div>
  );
}
