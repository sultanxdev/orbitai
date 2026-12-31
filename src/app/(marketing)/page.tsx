import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Building2,
  CalendarCheck,
  CalendarClock,
  Check,
  Clock,
  CreditCard,
  Crown,
  Database,
  Flame,
  Gauge,
  IndianRupee,
  LayoutDashboard,
  Mail,
  MessageSquareText,
  Phone,
  PhoneCall,
  Play,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  Timer,
  TrendingUp,
  Users,
  Webhook,
} from "lucide-react";
import { OrbitLogo, OrbitMark } from "@/components/brand/OrbitLogo";
import { RibbedCtaSection } from "@/components/marketing/RibbedCtaSection";
import { FooterSection } from "@/components/marketing/FooterSection";
import { prisma } from "@/lib/db/prisma";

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
  {
    q: "What happens to leads that arrive late at night or go unanswered?",
    a: "Enquiries submitted outside 09:00–20:45 IST are saved immediately and auto-queued for the next morning window. Unanswered calls retry with capped exponential backoff (15m → 30m → 60m → 240m), while opt-out requests block future dials permanently.",
  },
];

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

interface HeroDashboardSnapshot {
  isLive: boolean;
  totalLeads: number;
  totalCalls: number;
  aiCalls: number;
  demoCalls: number;
  hotLeads: number;
  visitsBooked: number;
  avgDurationSec: number;
  totalMinutes: number;
  estimatedCostInr: number;
  bestLead: {
    name: string;
    phone: string;
    bhk: string | null;
    budget: string | null;
    visitSlot: string | null;
    score: number;
    heat: string;
    summary: string | null;
  } | null;
}

const SAMPLE_SNAPSHOT: HeroDashboardSnapshot = {
  isLive: false,
  totalLeads: 3,
  totalCalls: 2,
  aiCalls: 2,
  demoCalls: 0,
  hotLeads: 1,
  visitsBooked: 1,
  avgDurationSec: 101,
  totalMinutes: 3.5,
  estimatedCostInr: 14,
  bestLead: {
    name: "Aarav Mehta",
    phone: "+919811000101",
    bhk: "3 BHK",
    budget: "1.2 Cr",
    visitSlot: "Saturday 4:00 PM",
    score: 95,
    heat: "HOT",
    summary:
      "Interested in 3 BHK for self-use under 1.2 Cr. Site visit booked for Saturday 4:00 PM. Brochure sent on WhatsApp.",
  },
};

async function loadHeroDashboard(): Promise<HeroDashboardSnapshot> {
  if (!process.env.DATABASE_URL?.trim()) {
    return SAMPLE_SNAPSHOT;
  }

  try {
    const [
      totalLeads,
      hotLeads,
      visitsBooked,
      totalCalls,
      aiCalls,
      demoCalls,
      callAgg,
      usageAgg,
    ] = await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { heat: "HOT" } }),
      prisma.lead.count({ where: { status: "VISIT_BOOKED" } }),
      prisma.call.count(),
      prisma.call.count({ where: { direction: { in: ["OUTBOUND_SIP", "INBOUND_SIP"] } } }),
      prisma.call.count({ where: { direction: "WEB_DEMO" } }),
      prisma.call.aggregate({ _avg: { durationSec: true } }),
      prisma.usageRecord.aggregate({ _sum: { minutes: true, amountInr: true } }),
    ]);

    if (totalLeads === 0 && totalCalls === 0) {
      return SAMPLE_SNAPSHOT;
    }

    // Only expose anonymous aggregate metrics on the public landing page — never real buyer PII.
    return {
      isLive: true,
      totalLeads,
      totalCalls,
      aiCalls,
      demoCalls,
      hotLeads,
      visitsBooked,
      avgDurationSec: Math.round(callAgg._avg.durationSec ?? 0),
      totalMinutes: Number((usageAgg._sum.minutes ?? 0).toFixed(2)),
      estimatedCostInr: Number((usageAgg._sum.amountInr ?? 0).toFixed(2)),
      bestLead: SAMPLE_SNAPSHOT.bestLead,
    };
  } catch {
    return SAMPLE_SNAPSHOT;
  }
}

export const revalidate = 60;

export default async function HomePage() {
  const dash = await loadHeroDashboard();
  const hotPct = dash.totalLeads > 0 ? Math.round((dash.hotLeads / dash.totalLeads) * 100) : 0;
  const visitPct = dash.totalLeads > 0 ? Math.round((dash.visitsBooked / dash.totalLeads) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#202310] selection:bg-[#FCE9DF] selection:text-[#202310]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      {/* Framed Editorial Container — full-bleed sun glow enabled */}
      <div id="top" className="relative w-full overflow-x-clip bg-[#F7F6F2]">
        {/* Floating Pill Navbar — relative on mobile so it never covers footer content, sticky on md+ */}
        <header className="pointer-events-none relative z-40 pt-3 md:sticky md:top-0 md:pt-4">
          <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
            <div className="pointer-events-auto flex h-[52px] w-full items-center justify-between rounded-full border border-[#E5E3DB] bg-white/95 px-3.5 shadow-[0_8px_28px_-14px_rgba(32,35,16,0.12)] backdrop-blur-md sm:h-[58px] sm:px-6">
            <Link href="/" aria-label="OrbitAI home">
              <OrbitLogo surface="light" size="sm" />
            </Link>

            <nav className="hidden items-center gap-6 text-[13px] font-medium text-[#73756D] md:flex">
              <a href="#top" className="relative text-[#202310]">
                Home
                <span
                  aria-hidden
                  className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#F45B2A]"
                />
              </a>
              <a href="#capabilities" className="transition hover:text-[#202310]">
                Capabilities
              </a>
              <a href="#how-it-works" className="transition hover:text-[#202310]">
                How it works
              </a>
              <a href="#sample-call" className="transition hover:text-[#202310]">
                Sample call
              </a>
              <a href="#about" className="transition hover:text-[#202310]">
                About
              </a>
              <a href="#faq" className="transition hover:text-[#202310]">
                FAQ
              </a>
            </nav>

            <div className="flex items-center gap-2.5">
              <Link
                href="/login"
                className="hidden px-2.5 py-1 text-[12.5px] font-medium text-[#73756D] transition hover:text-[#202310] sm:inline-block"
              >
                Sign in
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F45B2A] px-4 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-[#e04c1d]"
              >
                Try Demo
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
          </div>
        </header>

        {/* 01 // HERO — Centered Copy + Prominent Rising Orange Sun + Real Dashboard */}
        <section className="relative overflow-x-clip pt-12 sm:pt-16">
          {/* Subtle dotted sky pattern */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-16 h-[560px] editorial-dots [mask-image:radial-gradient(ellipse_62%_64%_at_50%_40%,#000_20%,transparent_100%)]"
          />

          {/* Subtle concentric orbital hairline rings behind the headline (no stray dots over text) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 520"
            className="pointer-events-none absolute left-1/2 top-[-24px] h-[520px] w-[1200px] -translate-x-1/2 opacity-55"
            fill="none"
          >
            <circle cx="600" cy="240" r="320" stroke="#E5E3DB" strokeWidth="1" strokeDasharray="3 7" />
            <circle cx="600" cy="240" r="450" stroke="#E5E3DB" strokeWidth="1" />
            <circle cx="600" cy="240" r="570" stroke="#E5E3DB" strokeWidth="0.8" strokeOpacity="0.6" />
          </svg>

          {/* Balanced clean integration pills aligned to the exact same 1200px container ruler */}
          <div aria-hidden className="pointer-events-none relative mx-auto hidden w-full max-w-[1200px] px-6 sm:px-8 lg:block lg:px-10">
            <span className="absolute left-10 top-[44px] inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-medium text-[#202310] shadow-[0_6px_18px_-10px_rgba(32,35,16,0.16)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
              Meta Lead Ads
            </span>
            <span className="absolute right-10 top-[44px] inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-medium text-[#202310] shadow-[0_6px_18px_-10px_rgba(32,35,16,0.16)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
              Google Ads Forms
            </span>
            <span className="absolute left-10 top-[188px] inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-medium text-[#202310] shadow-[0_6px_18px_-10px_rgba(32,35,16,0.16)]">
              <PhoneCall className="h-3 w-3 text-[#F45B2A]" />
              30s SIP Callback
            </span>
            <span className="absolute right-10 top-[188px] inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3.5 py-1.5 font-mono text-[10.5px] font-medium text-[#202310] shadow-[0_6px_18px_-10px_rgba(32,35,16,0.16)]">
              <MessageSquareText className="h-3 w-3 text-[#202310]" />
              WhatsApp Brochure
            </span>
          </div>

          {/* Centered Hero Copy */}
          <div className="relative z-20 mx-auto max-w-4xl px-5 text-center sm:px-8">
            <h1 className="mx-auto mt-2 max-w-[820px] font-display text-[38px] font-bold leading-[1.03] tracking-[-0.04em] text-[#202310] sm:mt-4 sm:text-[56px] lg:text-[66px]">
              <span className="block">A smarter first response</span>
              <span className="block">
                to every <span className="text-[#F45B2A]">property enquiry.</span>
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-[540px] text-[15px] leading-[1.6] text-[#73756D] sm:text-[16.5px]">
              Save Meta &amp; Google Ads form leads, call automatically within 30 seconds in natural Hinglish, score hot buyers, and book site visits.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-full bg-[#F45B2A] px-6 py-3 text-[13.5px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(244,91,42,0.85)] transition hover:bg-[#e04c1d]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Try Live Demo
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-6 py-3 text-[13.5px] font-semibold text-[#202310] shadow-[0_2px_8px_-4px_rgba(32,35,16,0.06)] transition hover:border-[#202310]/30"
              >
                Open Dashboard
                <ArrowRight className="h-3.5 w-3.5 text-[#73756D]" />
              </Link>
            </div>
          </div>

          {/* Rising Orange Sun Horizon — soft radial dome dissolving completely before bottom */}
          <div className="relative mt-16 pb-10 sm:mt-20 sm:pb-14 lg:mt-24">
            {/* Soft wide outer sunrise glow (fades cleanly to transparent on sides & bottom) */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[-175px] z-0 h-[470px] w-[1400px] max-w-[130vw] -translate-x-1/2 rounded-full blur-[48px] sm:top-[-205px] sm:h-[520px]"
              style={{
                background:
                  "radial-gradient(ellipse 50% 52% at 50% 52%, rgba(244, 91, 42, 0.56) 0%, rgba(244, 91, 42, 0.30) 34%, rgba(252, 214, 196, 0.28) 58%, rgba(247, 246, 242, 0) 76%)",
              }}
            />
            {/* Luminous inner sun core peaking right behind the top border of the dashboard */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[-115px] z-0 h-[270px] w-[960px] max-w-[100vw] -translate-x-1/2 rounded-full blur-[36px] sm:top-[-135px] sm:h-[310px]"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 55%, rgba(255, 152, 112, 0.85) 0%, rgba(244, 91, 42, 0.72) 44%, rgba(244, 91, 42, 0.20) 72%, rgba(244, 91, 42, 0) 100%)",
              }}
            />

            <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
              {/* Complete 4-sided frosted double-bezel shell */}
              <div className="rounded-[24px] border border-white/90 bg-white/75 p-1.5 shadow-[0_-12px_50px_-20px_rgba(244,91,42,0.28),0_26px_60px_-28px_rgba(32,35,16,0.18)] backdrop-blur-md sm:p-2">
              <div className="overflow-hidden rounded-[18px] border border-[#E5E3DB] bg-[#F7F6F2]">
                <div className="grid md:grid-cols-[216px_1fr]">
                {/* Real Dashboard Sidebar */}
                <aside className="hidden flex-col border-r border-[#E5E3DB] bg-white md:flex">
                  <div className="flex h-14 items-center gap-2.5 border-b border-[#E5E3DB] px-4">
                    <OrbitMark className="h-7 w-7 rounded-[8px]" />
                    <div className="leading-tight">
                      <div className="font-display text-[13px] font-bold tracking-[-0.02em] text-[#202310]">
                        OrbitAI
                      </div>
                      <div className="font-mono text-[9px] uppercase tracking-wider text-[#73756D]">
                        Console
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1 p-3">
                    <div className="mb-1 px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#73756D]">
                      Workspace
                    </div>
                    {[
                      { href: "/dashboard", label: "Overview", icon: LayoutDashboard, active: true },
                      { href: "/dashboard/leads", label: "Leads & Calls", icon: Users, active: false },
                      { href: "/dashboard/property", label: "Property Data", icon: Building2, active: false },
                      { href: "/dashboard/billing", label: "Usage & Costs", icon: CreditCard, active: false },
                    ].map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium transition ${
                          item.active
                            ? "bg-[#F45B2A] text-white"
                            : "text-[#73756D] hover:bg-[#F7F6F2] hover:text-[#202310]"
                        }`}
                      >
                        <item.icon className="h-3.5 w-3.5" />
                        {item.label}
                      </Link>
                    ))}

                    <div className="mb-1 mt-4 px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#73756D]">
                      Sandbox
                    </div>
                    <Link
                      href="/demo"
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-medium text-[#73756D] transition hover:bg-[#F7F6F2] hover:text-[#202310]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Live Voice Demo
                    </Link>
                  </div>

                  <div className="border-t border-[#E5E3DB] p-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCE9DF] text-[10px] font-bold text-[#F45B2A]">
                        OW
                      </span>
                      <div className="min-w-0 leading-tight">
                        <div className="truncate text-[11px] font-semibold text-[#202310]">
                          Owner Console
                        </div>
                        <div className="truncate font-mono text-[9px] text-[#73756D]">
                          {dash.isLive ? "Live PostgreSQL" : "Demo snapshot"}
                        </div>
                      </div>
                    </div>
                  </div>
                </aside>

                {/* Real Dashboard Main Area */}
                <div className="min-w-0 bg-[#F7F6F2]">
                  {/* Top Bar matching DashboardShell */}
                  <div className="flex h-14 items-center justify-between gap-2 border-b border-[#E5E3DB] bg-white px-4 sm:px-5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="hidden text-[#73756D] sm:inline">OrbitAI</span>
                      <span className="hidden text-[#E5E3DB] sm:inline">/</span>
                      <span className="font-display font-semibold text-[#202310]">Overview</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DB] bg-[#FCE9DF] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#202310]">
                        <Clock className="h-3 w-3 text-[#F45B2A]" />
                        09:00–20:45 IST
                      </span>
                      <Link
                        href="/demo"
                        className="hidden items-center gap-1 rounded-lg border border-[#E5E3DB] bg-white px-2.5 py-1 text-[11px] font-medium text-[#202310] transition hover:bg-[#F7F6F2] sm:inline-flex"
                      >
                        <Phone className="h-3 w-3 text-[#F45B2A]" />
                        Test Demo
                      </Link>
                    </div>
                  </div>

                  {/* Overview Content matching OverviewClient */}
                  <div className="space-y-4 p-4 sm:p-5">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <div className="font-display text-lg font-bold tracking-[-0.02em] text-[#202310]">
                          Call &amp; Lead Analytics
                        </div>
                        <div className="text-[11px] text-[#73756D]">
                          {dash.isLive
                            ? "Live metrics synced directly from Neon PostgreSQL."
                            : "Real-time overview of Hinglish AI calls, hot buyers, and site visits."}
                        </div>
                      </div>
                      <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DB] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#202310] transition hover:border-[#202310]/30"
                      >
                        <RefreshCw className="h-3 w-3 text-[#73756D]" />
                        Open live
                      </Link>
                    </div>

                    {/* 6 Real KPI Cards */}
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                      {[
                        {
                          label: "Total Calls",
                          value: String(dash.totalCalls),
                          sub: `${dash.aiCalls} AI SIP · ${dash.demoCalls} web demos`,
                          icon: PhoneCall,
                        },
                        {
                          label: "Hot Leads",
                          value: String(dash.hotLeads),
                          sub: `${hotPct}% of ${dash.totalLeads} total leads`,
                          icon: Flame,
                        },
                        {
                          label: "Site Visits Booked",
                          value: String(dash.visitsBooked),
                          sub: `${visitPct}% visit conversion`,
                          icon: CalendarCheck,
                        },
                        {
                          label: "Avg Call Duration",
                          value: `${dash.avgDurationSec}s`,
                          sub: "180s hard safety cap",
                          icon: Timer,
                        },
                        {
                          label: "Billed Minutes",
                          value: `${dash.totalMinutes} min`,
                          sub: "30-second pulses",
                          icon: Clock,
                        },
                        {
                          label: "Estimated Call Cost",
                          value: `₹${dash.estimatedCostInr}`,
                          sub: "Local cost tracker",
                          icon: IndianRupee,
                        },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-xl border border-[#E5E3DB] bg-white p-3.5 transition hover:border-[#202310]/20"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#73756D]">
                              {kpi.label}
                            </span>
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#FCE9DF] text-[#F45B2A]">
                              <kpi.icon className="h-3.5 w-3.5" />
                            </span>
                          </div>
                          <div className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#202310] tabular-nums">
                            {kpi.value}
                          </div>
                          <div className="mt-0.5 truncate text-[10px] text-[#73756D]">
                            {kpi.sub}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Funnel + Best Lead Strip */}
                    <div className="grid gap-3 lg:grid-cols-12">
                      <div className="rounded-xl border border-[#E5E3DB] bg-white p-3.5 lg:col-span-5">
                        <div className="mb-2.5 flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#202310]">
                            <TrendingUp className="h-3.5 w-3.5 text-[#F45B2A]" />
                            Conversion Funnel
                          </span>
                          <span className="font-mono text-[10px] text-[#73756D] tabular-nums">
                            {dash.totalLeads}→{dash.hotLeads}→{dash.visitsBooked}
                          </span>
                        </div>
                        <div className="space-y-2 text-[10px]">
                          {[
                            { label: "Captured", count: dash.totalLeads, pct: 100, color: "bg-[#202310]" },
                            { label: "Hot Buyers", count: dash.hotLeads, pct: hotPct, color: "bg-[#F45B2A]" },
                            { label: "Visits Booked", count: dash.visitsBooked, pct: visitPct, color: "bg-[#F45B2A]/60" },
                          ].map((row) => (
                            <div key={row.label}>
                              <div className="flex justify-between text-[#73756D]">
                                <span>{row.label}</span>
                                <span className="font-mono text-[#202310] tabular-nums">
                                  {row.count} ({row.pct}%)
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F7F6F2]">
                                <div
                                  className={`h-full rounded-full ${row.color}`}
                                  style={{ width: `${row.pct}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#E5E3DB] bg-[#202310] p-3.5 text-[#F7F6F2] lg:col-span-7">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FCE9DF]">
                            <Crown className="h-3.5 w-3.5 text-[#F45B2A]" />
                            Best Lead Right Now
                            <span className="font-mono text-[9px] font-normal uppercase tracking-wider text-[#E5E3DB]/60">
                              · sample
                            </span>
                          </span>
                          {dash.bestLead && (
                            <span className="rounded-full bg-[#F45B2A] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-white tabular-nums">
                              {dash.bestLead.heat} · {dash.bestLead.score}/100
                            </span>
                          )}
                        </div>
                        {dash.bestLead && (
                          <div className="mt-2.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div>
                                <div className="font-display text-sm font-bold text-white">
                                  {dash.bestLead.name}
                                </div>
                                <div className="font-mono text-[10px] text-[#E5E3DB]/70">
                                  {dash.bestLead.phone} · {dash.bestLead.bhk || "—"} · {dash.bestLead.budget || "—"}
                                </div>
                              </div>
                              <div className="font-mono text-[10px] font-semibold text-[#FCE9DF]">
                                {dash.bestLead.visitSlot || "Visit pending"}
                              </div>
                            </div>
                            {dash.bestLead.summary && (
                              <p className="mt-2 line-clamp-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-[10.5px] leading-snug text-[#F7F6F2]/90">
                                {dash.bestLead.summary}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* 02 // CAPABILITIES */}
        <section id="capabilities" className="relative">

          <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-20 lg:px-10">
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
        <section id="how-it-works" className="relative bg-white/60">

          <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-20 lg:px-10">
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
        <section id="sample-call" className="relative">

          <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-20 lg:px-10">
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
        <section id="reliability" className="relative bg-white/60">

          <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-20 lg:px-10">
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
        <section id="about" className="relative">

          <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-20 lg:px-10">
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

        {/* 07 // FAQ — refined OrbitAI SaaS split with sticky intro & tactile accordion cards */}
        <section id="faq" className="relative bg-[#F7F6F2] scroll-mt-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
              {/* Left sticky intro & quick contact card */}
              <div className="lg:sticky lg:top-28 lg:col-span-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#73756D]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
                  07 // FAQ
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[#202310] sm:text-4xl">
                  Common questions<span className="text-[#F45B2A]">.</span>
                </h2>
                <p className="mt-3 text-[14px] leading-[1.65] text-[#73756D]">
                  Clear answers on Meta &amp; Google Ads webhooks, 30-second callbacks, self-hosted LiveKit VPS, and TRAI guardrails.
                </p>

                <div className="mt-7 hidden rounded-2xl border border-[#E5E3DB] bg-white p-5 lg:block">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F45B2A]">
                    Need a walkthrough?
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#73756D]">
                    Hear a live Hinglish call in your browser or reach out with your setup questions.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/demo"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#202310] px-4 py-2 text-[12px] font-semibold text-[#F7F6F2] transition hover:bg-[#2e3218]"
                    >
                      <Play className="h-3 w-3 fill-[#F45B2A] text-[#F45B2A]" />
                      Try live demo
                    </Link>
                    <a
                      href="mailto:hello@orbitai.sultanx.dev"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-2 text-[12px] font-semibold text-[#202310] transition hover:border-[#202310]/25"
                    >
                      <Mail className="h-3 w-3 text-[#73756D]" />
                      Email us
                    </a>
                  </div>
                </div>
              </div>

              {/* Right separated accordion cards */}
              <div className="space-y-3 lg:col-span-8">
                {FAQS.map((item, idx) => (
                  <details
                    key={item.q}
                    open={idx === 0}
                    className="group rounded-2xl border border-[#E5E3DB] bg-white px-5 py-4 transition-all duration-150 hover:border-[#202310]/20 open:border-[#F45B2A]/45 open:shadow-[0_14px_32px_-22px_rgba(32,35,16,0.22)] sm:px-6 sm:py-5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                      <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                        <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold tabular-nums text-[#73756D] transition-colors group-open:text-[#F45B2A] sm:mt-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[#202310] sm:text-[15.5px]">
                          {item.q}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5E3DB] bg-[#F7F6F2] text-[#73756D] transition-all duration-200 group-hover:border-[#202310]/25 group-open:rotate-45 group-open:border-[#F45B2A]/35 group-open:bg-[#FCE9DF] group-open:text-[#F45B2A]"
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </summary>
                    <div className="mt-3.5 border-t border-[#E5E3DB]/70 pt-3.5 sm:pl-9">
                      <p className="text-[13.5px] leading-[1.7] text-[#73756D] sm:text-[14px]">
                        {item.a}
                      </p>
                    </div>
                  </details>
                ))}

                {/* Mobile quick walkthrough card */}
                <div className="mt-6 rounded-2xl border border-[#E5E3DB] bg-white p-5 lg:hidden">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F45B2A]">
                    Need a walkthrough?
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#73756D]">
                    Hear a live Hinglish call in your browser or email us directly.
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <Link
                      href="/demo"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#202310] px-4 py-2.5 text-[12.5px] font-semibold text-[#F7F6F2] transition hover:bg-[#2e3218] sm:w-auto"
                    >
                      <Play className="h-3.5 w-3.5 fill-[#F45B2A] text-[#F45B2A]" />
                      Try live demo
                    </Link>
                    <a
                      href="mailto:hello@orbitai.sultanx.dev"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-2.5 text-[12.5px] font-semibold text-[#202310] transition hover:border-[#202310]/25 sm:w-auto"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#73756D]" />
                      Email us
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 08 // FINAL CTA — Glowing Orange Ribbed Glass Columns */}
        <RibbedCtaSection />

        {/* Illustrated Pipe-Frame Footer */}
        <FooterSection />
      </div>
    </div>
  );
}
