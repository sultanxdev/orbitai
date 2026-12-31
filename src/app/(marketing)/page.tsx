import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarClock,
  Check,
  ChevronDown,
  Database,
  Flame,
  Gauge,
  MessageSquareText,
  Phone,
  PhoneCall,
  Play,
  Server,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";

const CAPABILITIES = [
  {
    icon: Webhook,
    code: "01",
    title: "Meta & Google Ads Intake",
    desc: "Receives Meta Lead Ads, Google Ads Lead Form Extension (user_column_data), and website forms on a single verified webhook.",
  },
  {
    icon: PhoneCall,
    code: "02",
    title: "30-Second Auto-Callback",
    desc: "Persists every enquiry to PostgreSQL first, checks TRAI rules, and triggers an outbound Hinglish call immediately inside calling hours.",
  },
  {
    icon: Flame,
    code: "03",
    title: "Deterministic Lead Scoring",
    desc: "Scores buyers 0–100 from structured intent signals (BHK, budget, purpose, site-visit slot) and surfaces the best lead on top.",
  },
  {
    icon: MessageSquareText,
    code: "04",
    title: "WhatsApp Brochure & Maps",
    desc: "Triggers Meta WhatsApp Cloud API templates mid-call so interested homebuyers get the project PDF and Google Maps pin instantly.",
  },
  {
    icon: Server,
    code: "05",
    title: "Cloud Testing, VPS Production",
    desc: "Iterate rapidly on LiveKit Cloud free tier, then switch LIVEKIT_URL to your self-hosted LiveKit VPS with zero code changes.",
  },
  {
    icon: Gauge,
    code: "06",
    title: "Local Call Cost Tracking",
    desc: "Logs every connected minute in 30-second pulses and estimates INR spend locally—no payment gateway or card charging required.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Webhook,
    title: "Form submitted",
    desc: "A buyer fills your Meta Lead Ad, Google Ads Lead Form, or website enquiry form.",
  },
  {
    step: "02",
    icon: Database,
    title: "Saved & guard-checked",
    desc: "Webhook authenticates, normalizes to +91, deduplicates retries, and saves to PostgreSQL.",
  },
  {
    step: "03",
    icon: PhoneCall,
    title: "Called within 30 seconds",
    desc: "The Hinglish voice agent dials via LiveKit SIP—or queues after-hours leads for 09:00 IST.",
  },
  {
    step: "04",
    icon: Flame,
    title: "Qualified & handed off",
    desc: "Captures intent, sends the WhatsApp brochure, logs transcript, and emails HOT alerts.",
  },
];

const RELIABILITY_ITEMS = [
  {
    icon: CalendarClock,
    title: "TRAI Calling Hours & Opt-Out",
    desc: "Strictly dials between 09:00 and 20:45 IST for enquiries ≤ 7 days old. Saying 'not interested' marks score 5 (COLD) and blocks re-dials.",
  },
  {
    icon: Bot,
    title: "Mid-Call LLM Failover",
    desc: "Runs gpt-4o-mini with automatic @livekit/agents FallbackAdapter failover to sarvam-105b on timeouts—plus a hard 180-second cap.",
  },
  {
    icon: ShieldCheck,
    title: "Encrypted Secrets & Webhook Auth",
    desc: "AES-256-GCM encryption for stored WhatsApp tokens, HMAC-SHA256 Meta signature check, google_key validation, and Better Auth login.",
  },
  {
    icon: Server,
    title: "After-Hours Queue & Recording",
    desc: "Late-night leads auto-queue for 09:00 IST with capped exponential retry backoff. Optional LiveKit Egress records .ogg audio to R2/S3.",
  },
];

const FAQS = [
  {
    q: "How do Meta Ads and Google Ads forms connect to OrbitAI?",
    a: "Point your Meta Lead Ads webhook, Google Ads Lead Form Extension webhook (user_column_data), or website form to /api/webhooks/leads (or /api/webhooks/meta). Requests are verified with your rotating x-api-key, google_key, or Meta HMAC-SHA256 signature.",
  },
  {
    q: "What happens in the first 30 seconds after a buyer submits a form?",
    a: "OrbitAI saves the lead to Neon PostgreSQL first so no enquiry is ever lost. It then checks duplicate IDs, prior opt-out status, the 7-day enquiry age guard, and the 09:00–20:45 IST window, before dispatching the LiveKit SIP outbound call right away.",
  },
  {
    q: "Why LiveKit Cloud for testing and self-hosted LiveKit for production?",
    a: "LiveKit Cloud lets you run browser /demo tests and early SIP calls immediately with zero VPS setup. For real high-volume conversations, swap LIVEKIT_URL to your self-hosted LiveKit VPS for lower operating cost and full control.",
  },
  {
    q: "Does OrbitAI use a payment gateway?",
    a: "No. OrbitAI is built as a custom Hinglish AI calling agent for one real estate team—not a multi-tenant billing SaaS. Usage and estimated INR cost are tracked locally in PostgreSQL, and multi-tenant billing can be added later if you expand to 10–15+ clients.",
  },
  {
    q: "How do you prevent the AI from inventing prices or fake discounts?",
    a: "Every call hydrates verified project data directly from your CompanyProfile table edited in /dashboard/property. The prompt restricts replies strictly to those facts, forbids markdown/emojis/hidden discounts/fixed EMIs, and routes payment plans to a human advisor.",
  },
];

function CornerTick({ side }: { side: "left" | "right" }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute -top-[3px] h-[5px] w-[5px] bg-[#202310] ${
        side === "left" ? "-left-[3px]" : "-right-[3px]"
      }`}
    />
  );
}

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev";

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "OrbitAI",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      description:
        "A smarter first response to every property enquiry. Custom Hinglish AI calling agent for Indian real estate teams.",
      areaServed: { "@type": "Country", name: "India" },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "OrbitAI",
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      name: "OrbitAI",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description:
        "Custom Hinglish AI calling agent that receives Meta Lead Ads and Google Ads form submissions, saves them to PostgreSQL, dials within 30 seconds, scores HOT/WARM/COLD leads, and sends WhatsApp brochures.",
      areaServed: "IN",
      featureList: [
        "Meta Lead Ads and Google Ads Lead Form webhooks",
        "30-second outbound Hinglish AI callback",
        "TRAI 09:00–20:45 IST calling window and opt-out protection",
        "Deterministic 0–100 HOT/WARM/COLD lead scoring",
        "WhatsApp Cloud API brochure and Google Maps pin delivery",
        "LiveKit Cloud testing and self-hosted VPS production support",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#202310] selection:bg-[#FCE9DF] selection:text-[#202310]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      {/* Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E5E3DB] bg-[#F7F6F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="OrbitAI home">
            <OrbitLogo surface="light" size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-[13.5px] font-medium text-[#73756D] md:flex">
            <a href="#capabilities" className="transition hover:text-[#202310]">
              Capabilities
            </a>
            <a href="#how-it-works" className="transition hover:text-[#202310]">
              How it works
            </a>
            <a href="#sample-call" className="transition hover:text-[#202310]">
              Sample call
            </a>
            <a href="#reliability" className="transition hover:text-[#202310]">
              Reliability
            </a>
            <a href="#about" className="transition hover:text-[#202310]">
              Best for
            </a>
            <a href="#faq" className="transition hover:text-[#202310]">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-[13px] font-medium text-[#73756D] transition hover:text-[#202310] sm:inline-block"
            >
              Sign in
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-lg bg-[#202310] px-4 py-2 text-[13px] font-medium text-[#F7F6F2] transition hover:bg-[#14160a]"
            >
              Try live demo
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Framed Editorial Container */}
      <div className="mx-auto max-w-[1200px] border-x border-[#E5E3DB] bg-[#F7F6F2]">
        {/* 01 // HERO */}
        <section className="relative overflow-hidden px-5 pb-20 pt-5 sm:px-10 sm:pb-28">
          <CornerTick side="left" />
          <CornerTick side="right" />

          {/* Flat dotted halftone pattern */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 editorial-dots [mask-image:radial-gradient(ellipse_62%_65%_at_50%_55%,#000_25%,transparent_100%)]"
          />

          {/* Section corner technical labels (Geist Mono) */}
          <div className="relative flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
            <span>01 // Voice Reception</span>
            <span className="hidden sm:inline">IN // Residential Real Estate</span>
          </div>

          <div className="relative mx-auto max-w-4xl pb-4 pt-12 text-center sm:pt-16">
            {/* Capsule badge */}
            <Link
              href="/demo"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#E5E3DB] bg-white p-1 pr-3.5 text-[12px] text-[#73756D] transition hover:border-[#202310]/30"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#202310] px-2.5 py-0.5 font-medium text-[#F7F6F2]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
                Live Demo
              </span>
              <span className="font-medium text-[#202310]">
                Meta Ads, Google Ads &amp; Site Visits
              </span>
              <ArrowRight className="h-3 w-3 text-[#73756D]" />
            </Link>

            {/* Manrope heading — flat orange badge, no gradients or 3D effects */}
            <h1 className="mx-auto mt-8 max-w-[900px] font-display text-[42px] font-bold leading-[1.04] tracking-[-0.035em] text-[#202310] sm:text-[62px] lg:text-[74px]">
              A smarter first response
              <br className="hidden sm:block" />{" "}
              <span className="mt-1 inline-flex items-center gap-2 sm:gap-3.5">
                <span className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] bg-[#F45B2A] text-white sm:h-[56px] sm:w-[56px] sm:rounded-[14px]">
                  <Phone className="h-5 w-5 sm:h-7 sm:w-7" strokeWidth={2.1} />
                </span>
                <span>
                  to every{" "}
                  <span className="text-[#F45B2A]">property</span>
                </span>
              </span>
              <br />
              <span className="text-[#F45B2A]">enquiry.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-[560px] text-[15px] leading-[1.65] text-[#73756D] sm:text-[16.5px]">
              OrbitAI is a custom Hinglish AI calling agent built for residential real estate teams. When a buyer submits your Meta or Google Ads form, it saves the lead, calls within 30 seconds, qualifies intent, and books site visits—giving your sales team clear context on every call.
            </p>

            {/* Dual flat rounded buttons */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-lg bg-[#202310] px-6 py-3 text-[13.5px] font-semibold text-[#F7F6F2] transition hover:bg-[#14160a]"
              >
                Try live demo
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="#sample-call"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E5E3DB] bg-white px-6 py-3 text-[13.5px] font-semibold text-[#202310] transition hover:border-[#202310]/30"
              >
                <Play className="h-3 w-3 fill-[#F45B2A] text-[#F45B2A]" />
                See sample call
                <ArrowRight className="h-3.5 w-3.5 text-[#73756D]" />
              </a>
            </div>

            <p className="mt-7 font-mono text-[11px] tracking-[0.04em] text-[#73756D]">
              Built for residential developers · Project sales teams · India
            </p>
          </div>
        </section>

        {/* 02 // CAPABILITIES */}
        <section id="capabilities" className="relative border-t border-[#E5E3DB]">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="px-5 py-16 sm:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
                  02 // Capabilities
                </div>
                <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
                  Built for the whole ad-to-visit flow.
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[#73756D]">
                Focused on one real estate team&apos;s inbound enquiry pipeline—zero SaaS bloat.
              </p>
            </div>

            <div className="mt-10 grid overflow-hidden rounded-xl border border-[#E5E3DB] bg-white sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap, idx) => (
                <div
                  key={cap.code}
                  className={`border-[#E5E3DB] p-6 sm:p-7 ${
                    idx < 3 ? "lg:border-b" : ""
                  } ${idx % 3 !== 2 ? "lg:border-r" : ""} ${
                    idx < 4 ? "sm:max-lg:border-b" : ""
                  } ${idx % 2 === 0 ? "sm:max-lg:border-r" : ""} ${
                    idx < 5 ? "max-sm:border-b" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E3DB] bg-[#FCE9DF] text-[#F45B2A]">
                      <cap.icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] text-[#73756D]">{cap.code}</span>
                  </div>
                  <h3 className="mt-5 font-display text-[15.5px] font-semibold tracking-[-0.01em] text-[#202310]">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#73756D]">
                    {cap.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03 // HOW IT WORKS */}
        <section id="how-it-works" className="relative border-t border-[#E5E3DB] bg-white/50">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="px-5 py-16 sm:px-10">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
              03 // How it works
            </div>
            <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
              From ad click to booked visit in four steps.
            </h2>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-[#E5E3DB] bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#F45B2A]">
                      STEP {item.step}
                    </span>
                    <item.icon className="h-4 w-4 text-[#73756D]" />
                  </div>
                  <h3 className="mt-4 font-display text-[15.5px] font-semibold text-[#202310]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#73756D]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 04 // SAMPLE CALL */}
        <section id="sample-call" className="relative border-t border-[#E5E3DB]">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="px-5 py-16 sm:px-10">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
                  04 // Sample Call
                </div>
                <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
                  Natural Hinglish. Grounded answers.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#73756D]">
                  OrbitAI uses Silero VAD, Sarvam saaras:v3 (codemix), and bulbul:v3 to speak concisely with Indian homebuyers—answering strictly from your verified project facts in PostgreSQL.
                </p>

                <ul className="mt-6 space-y-2.5 text-[13.5px] text-[#202310]">
                  {[
                    "Discloses call recording in the opening line",
                    "Captures BHK, budget, purpose & preferred visit slot",
                    "Sends WhatsApp PDF brochure & Maps pin mid-call",
                    "Instant opt-out detection stops future calls",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FCE9DF] text-[#F45B2A]">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                      {line}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/demo"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#202310] px-5 py-2.5 text-[13px] font-semibold text-[#F7F6F2] transition hover:bg-[#14160a]"
                  >
                    <Play className="h-3 w-3 fill-[#F45B2A] text-[#F45B2A]" />
                    Run live browser call
                  </Link>
                  <Link
                    href="/dashboard/leads"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DB] bg-white px-4 py-2.5 text-[13px] font-medium text-[#202310] transition hover:border-[#202310]/30"
                  >
                    Open leads console
                    <ArrowRight className="h-3.5 w-3.5 text-[#73756D]" />
                  </Link>
                </div>
              </div>

              {/* Flat Editorial Call Log */}
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-[#E5E3DB] bg-white">
                  <div className="flex items-center justify-between border-b border-[#E5E3DB] bg-[#F7F6F2] px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-2 w-2 rounded-full bg-[#F45B2A]" />
                      <span className="font-mono text-[11px] font-medium text-[#73756D]">
                        call_sip-aarav-001 · OUTBOUND_SIP
                      </span>
                    </div>
                    <span className="rounded-full bg-[#FCE9DF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#F45B2A] tabular-nums">
                      HOT · 95/100
                    </span>
                  </div>

                  <div className="space-y-4 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-display text-sm font-semibold text-[#202310]">
                          Aarav Mehta
                        </div>
                        <div className="font-mono text-[11.5px] text-[#73756D]">
                          +91 98110 00101 · Meta Lead Ad · 01:58
                        </div>
                      </div>
                      <span className="rounded-md border border-[#E5E3DB] bg-[#F7F6F2] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#202310]">
                        VISIT_BOOKED
                      </span>
                    </div>

                    {/* Flat minimal waveform */}
                    <div className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] px-4">
                      {[16, 28, 22, 46, 30, 38, 18, 34, 52, 26, 38, 22, 44, 28, 18, 32, 24, 36, 18, 28].map(
                        (h, i) => (
                          <span
                            key={i}
                            className={`w-1 rounded-full ${
                              i % 3 === 0 ? "bg-[#F45B2A]" : "bg-[#202310]/20"
                            }`}
                            style={{ height: `${h}%` }}
                          />
                        )
                      )}
                    </div>

                    <div className="space-y-2.5 text-[13px] leading-snug">
                      <div className="rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-3 text-[#202310]">
                        <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F45B2A]">
                          Riya AI
                        </span>
                        Namaste Aarav ji, main Riya bol rahi hoon Skyline Properties se. Ye call quality ke liye record ki ja rahi hai. Kya aap 2 BHK ya 3 BHK dekh rahe hain?
                      </div>
                      <div className="ml-6 rounded-lg bg-[#202310] px-4 py-3 text-[#F7F6F2]">
                        <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FCE9DF]">
                          Buyer
                        </span>
                        Self-use ke liye 3 BHK dekh raha hoon, budget 1.2 Cr hai. Saturday 4 PM site visit confirm kar do.
                      </div>
                      <div className="rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-3 text-[#202310]">
                        <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F45B2A]">
                          Riya AI
                        </span>
                        Bilkul! Emerald Enclave mein 3 BHK 1.15 Cr se start hai. Saturday 4 PM visit book kar diya hai aur brochure WhatsApp bhej rahi hoon.
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      {[
                        { label: "Config", value: "3 BHK" },
                        { label: "Budget", value: "1.2 Cr" },
                        { label: "Visit slot", value: "Sat 4:00 PM" },
                      ].map((t) => (
                        <div
                          key={t.label}
                          className="rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] px-3 py-2"
                        >
                          <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#73756D]">
                            {t.label}
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-[#202310]">
                            {t.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 05 // RELIABILITY */}
        <section id="reliability" className="relative border-t border-[#E5E3DB] bg-white/50">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="px-5 py-16 sm:px-10">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
              05 // Reliability &amp; Guardrails
            </div>
            <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
              Compliant by default. Safe in production.
            </h2>

            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {RELIABILITY_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="flex gap-4 rounded-xl border border-[#E5E3DB] bg-white p-6"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#202310] text-[#F7F6F2]">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-[15.5px] font-semibold text-[#202310]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#73756D]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 06 // BEST FOR / ABOUT */}
        <section id="about" className="relative border-t border-[#E5E3DB]">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="px-5 py-16 sm:px-10">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
                  06 // Best For &amp; Architecture
                </div>
                <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
                  Custom single-company agent today. Expandable later.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#73756D]">
                  OrbitAI is built specifically for one residential developer, broker, or project sales team running Meta Ads or Google Ads—not a bloated multi-tenant billing platform. It stays simple, reliable, and cost-effective while keeping clean auth, encryption, and PostgreSQL structure if you ever scale to 10–15+ clients.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F45B2A]">
                    Testing Setup
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#202310]">
                    LiveKit Cloud
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#73756D]">
                    Quick browser /demo calls and initial SIP testing on the free tier with zero server management.
                  </p>
                </div>
                <div className="rounded-xl border border-[#202310] bg-[#202310] p-6 text-[#F7F6F2]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FCE9DF]">
                    Production Setup
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold">
                    Self-Hosted VPS
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#E5E3DB]/80">
                    Run LiveKit Server + Docker voice worker on your own VPS for live calls—just swap{" "}
                    <code className="font-mono text-xs text-white">LIVEKIT_URL</code>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 07 // FAQ */}
        <section id="faq" className="relative border-t border-[#E5E3DB] bg-white/50">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="mx-auto max-w-3xl px-5 py-16 sm:px-10">
            <div className="text-center">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#73756D]">
                07 // FAQ
              </div>
              <h2 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
                Common questions
              </h2>
            </div>

            <div className="mt-10 divide-y divide-[#E5E3DB] rounded-xl border border-[#E5E3DB] bg-white">
              {FAQS.map((item) => (
                <details key={item.q} className="group px-6 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[14.5px] font-semibold text-[#202310]">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#73756D] transition group-open:rotate-180 group-open:text-[#F45B2A]" />
                  </summary>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#73756D]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 08 // FINAL CTA (flat #202310 olive — zero gradients/blur) */}
        <section className="relative border-t border-[#E5E3DB] px-5 py-16 sm:px-10">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="rounded-xl bg-[#202310] px-6 py-14 text-center text-[#F7F6F2] sm:px-12">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#FCE9DF]/70">
              08 // Get Started
            </div>
            <h2 className="mx-auto mt-3 max-w-xl font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
              Respond to every flat enquiry in 30 seconds<span className="text-[#F45B2A]">.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#E5E3DB]/80">
              Try a live Hinglish voice call right in your browser or sign in to inspect the owner dashboard.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7F6F2] px-6 py-3 text-[13.5px] font-semibold text-[#202310] transition hover:bg-white"
              >
                <Play className="h-3 w-3 fill-[#F45B2A] text-[#F45B2A]" />
                Try live demo
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-6 py-3 text-[13.5px] font-semibold text-[#F7F6F2] transition hover:bg-white/10"
              >
                Open dashboard
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative border-t border-[#E5E3DB] px-5 py-10 sm:px-10">
          <CornerTick side="left" />
          <CornerTick side="right" />

          <div className="flex flex-wrap items-start justify-between gap-8 text-[13px]">
            <div className="max-w-xs">
              <Link href="/" aria-label="OrbitAI home">
                <OrbitLogo surface="light" size="sm" />
              </Link>
              <p className="mt-2.5 text-xs leading-relaxed text-[#73756D]">
                A smarter first response to every property enquiry. Meta &amp; Google Ads webhooks, LiveKit Cloud &amp; VPS, Sarvam AI, Neon PostgreSQL.
              </p>
            </div>

            <div className="flex flex-wrap gap-10 text-xs">
              <div>
                <div className="font-mono uppercase tracking-[0.1em] text-[#73756D]">Page</div>
                <ul className="mt-2.5 space-y-2 text-[#202310]/80">
                  <li><a href="#capabilities" className="hover:text-[#202310]">Capabilities</a></li>
                  <li><a href="#how-it-works" className="hover:text-[#202310]">How it works</a></li>
                  <li><a href="#sample-call" className="hover:text-[#202310]">Sample call</a></li>
                  <li><a href="#faq" className="hover:text-[#202310]">FAQ</a></li>
                </ul>
              </div>
              <div>
                <div className="font-mono uppercase tracking-[0.1em] text-[#73756D]">Console</div>
                <ul className="mt-2.5 space-y-2 text-[#202310]/80">
                  <li><Link href="/demo" className="hover:text-[#202310]">Live Demo</Link></li>
                  <li><Link href="/dashboard" className="hover:text-[#202310]">Overview</Link></li>
                  <li><Link href="/dashboard/leads" className="hover:text-[#202310]">Leads &amp; Calls</Link></li>
                  <li><Link href="/dashboard/property" className="hover:text-[#202310]">Property Data</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E3DB] pt-5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#73756D]">
            <span>© {new Date().getFullYear()} OrbitAI</span>
            <span>IN // Real Estate Voice AI</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
