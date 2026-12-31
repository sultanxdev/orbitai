"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Cpu,
  HardDrive,
  KeyRound,
  Mail,
  Wrench,
} from "lucide-react";

const SETUP_STEPS = [
  {
    n: "01",
    day: "Day 1",
    title: "Connect ad webhooks",
    desc: "Link Meta Lead Ads, Google Ads forms, or your website form to /api/webhooks/leads.",
  },
  {
    n: "02",
    day: "Day 2",
    title: "Load verified project facts",
    desc: "Add project name, BHK prices, location pin, and WhatsApp brochure PDF in the dashboard.",
  },
  {
    n: "03",
    day: "Day 3",
    title: "Attach SIP & AI keys",
    desc: "Plug in your India SIP DID number, Sarvam/OpenAI keys, and LiveKit Cloud or VPS URL.",
  },
  {
    n: "04",
    day: "Day 4–5",
    title: "Test & go live",
    desc: "Verify Hinglish call quality in browser /demo, then turn on live 30-second callbacks.",
  },
];

interface VolumePreset {
  id: string;
  label: string;
  calls: number;
  minutes: number;
  ai: [number, number];
  sip: [number, number];
  livekit: [number, number];
  infra: [number, number];
  note: string;
}

const VOLUME_PRESETS: VolumePreset[] = [
  {
    id: "100",
    label: "100 calls",
    calls: 100,
    minutes: 200,
    ai: [500, 1000],
    sip: [120, 240],
    livekit: [0, 0],
    infra: [0, 0],
    note: "Runs on LiveKit Cloud & DB free tiers",
  },
  {
    id: "500",
    label: "500 calls",
    calls: 500,
    minutes: 1000,
    ai: [2500, 5000],
    sip: [600, 1200],
    livekit: [800, 1200],
    infra: [0, 1000],
    note: "Single dedicated VPS handles concurrent calls",
  },
  {
    id: "1500",
    label: "1,500 calls",
    calls: 1500,
    minutes: 3000,
    ai: [7500, 15000],
    sip: [1800, 3600],
    livekit: [1200, 2500],
    infra: [1500, 3000],
    note: "Dedicated LiveKit VPS + scaled Postgres",
  },
  {
    id: "3000",
    label: "3,000 calls",
    calls: 3000,
    minutes: 6000,
    ai: [15000, 30000],
    sip: [3600, 7200],
    livekit: [2500, 4500],
    infra: [2500, 5000],
    note: "High-volume sales team setup",
  },
];

function fmtInr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

function fmtRange([min, max]: [number, number]) {
  if (min === 0 && max === 0) return "₹0";
  if (min === max) return fmtInr(min);
  return `${fmtInr(min)} – ${fmtInr(max)}`;
}

export function SetupAndCostsSection() {
  const [selectedId, setSelectedId] = useState("500");
  const preset = VOLUME_PRESETS.find((v) => v.id === selectedId) ?? VOLUME_PRESETS[1];

  const totalMin = preset.ai[0] + preset.sip[0] + preset.livekit[0] + preset.infra[0];
  const totalMax = preset.ai[1] + preset.sip[1] + preset.livekit[1] + preset.infra[1];

  const aiMid = (preset.ai[0] + preset.ai[1]) / 2;
  const sipMid = (preset.sip[0] + preset.sip[1]) / 2;
  const lkMid = (preset.livekit[0] + preset.livekit[1]) / 2;
  const infraMid = (preset.infra[0] + preset.infra[1]) / 2;
  const sumMid = aiMid + sipMid + lkMid + infraMid || 1;

  const costRows = [
    {
      label: "Voice AI (STT + LLM + TTS)",
      meta: "Sarvam saaras:v3 · gpt-4o-mini · bulbul:v3",
      range: preset.ai,
      pct: (aiMid / sumMid) * 100,
      color: "bg-[#F45B2A]",
      dot: "#F45B2A",
    },
    {
      label: "India SIP / Telephony",
      meta: "Outbound minutes (~₹0.6–₹1.2/min) + DID",
      range: preset.sip,
      pct: (sipMid / sumMid) * 100,
      color: "bg-[#FF9B71]",
      dot: "#FF9B71",
    },
    {
      label: "LiveKit Media Server",
      meta: "Cloud free tier → self-hosted VPS",
      range: preset.livekit,
      pct: (lkMid / sumMid) * 100,
      color: "bg-[#FCE9DF]",
      dot: "#FCE9DF",
    },
    {
      label: "Database & Hosting",
      meta: "Neon Postgres + app + optional Redis/R2",
      range: preset.infra,
      pct: (infraMid / sumMid) * 100,
      color: "bg-[#8D9085]",
      dot: "#8D9085",
    },
  ];

  return (
    <section id="setup-costs" className="relative scroll-mt-24 bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#73756D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
              07 // Setup &amp; Running Costs
            </div>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#202310] sm:text-4xl">
              Clear setup. Direct provider costs<span className="text-[#F45B2A]">.</span>
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#73756D] sm:text-[15.5px]">
              Built as a custom deployment for your team—you pay AI, telephony, and server providers directly with zero hidden markup.
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-4 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#202310]">
            <CalendarClock className="h-3.5 w-3.5 text-[#F45B2A]" />
            Go-live in ~3–5 days
          </div>
        </div>

        {/* Full-Coverage 12-Column Bento Grid */}
        <div className="mt-10 grid gap-4 md:grid-cols-12">
          {/* Row 1 Left (5 cols): Visual Onboarding Timeline */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 transition hover:border-[#202310]/20 sm:p-7 md:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#F45B2A]">
                  Onboarding Timeline
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
                  <Wrench className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-[#202310]">
                How we set it up for you
              </h3>

              {/* Vertical connected step rail */}
              <ol className="relative mt-6 space-y-5">
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-[11px] top-3 w-px bg-[#E5E3DB]"
                />
                {SETUP_STEPS.map((step, i) => (
                  <li key={step.n} className="relative flex items-start gap-3.5">
                    <span
                      className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[9.5px] font-bold ${
                        i === SETUP_STEPS.length - 1
                          ? "border-[#F45B2A] bg-[#F45B2A] text-white"
                          : "border-[#E5E3DB] bg-[#FAF9F5] text-[#202310]"
                      }`}
                    >
                      {step.n}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-[#202310]">
                          {step.title}
                        </span>
                        <span className="rounded-md bg-[#F7F6F2] px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-[#73756D]">
                          {step.day}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-snug text-[#73756D]">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 text-[11.5px]">
              <span className="font-mono text-[#73756D]">One-time setup fee</span>
              <span className="font-semibold text-[#202310]">Scoped to your team</span>
            </div>
          </div>

          {/* Row 1 Right (7 cols, bold dark olive): Interactive Monthly Cost Estimator */}
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#202310] bg-[#202310] p-6 text-[#F7F6F2] shadow-[0_24px_60px_-34px_rgba(32,35,16,0.65)] sm:p-7 md:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#F45B2A]/22 blur-3xl"
            />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FCE9DF]">
                  Monthly Cost Estimator
                </span>
                <span className="rounded-full bg-[#F45B2A]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FCE9DF] ring-1 ring-inset ring-[#F45B2A]/40">
                  Direct provider bills
                </span>
              </div>

              {/* Volume selector pills */}
              <div className="mt-4 flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-1">
                {VOLUME_PRESETS.map((v) => {
                  const active = v.id === preset.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedId(v.id)}
                      className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                        active
                          ? "bg-[#F45B2A] text-white shadow-sm"
                          : "text-[#E5E3DB]/75 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>

              {/* Big bold estimated monthly total */}
              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="font-display text-3xl font-extrabold tracking-[-0.03em] tabular-nums text-white sm:text-[34px]">
                    {fmtInr(totalMin)} – {fmtInr(totalMax)}
                    <span className="ml-1.5 font-mono text-xs font-medium text-[#E5E3DB]/60">
                      / mo
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#E5E3DB]/70">
                    ~{preset.minutes.toLocaleString("en-IN")} mins (avg 2 min/call) &middot; {preset.note}
                  </p>
                </div>
              </div>

              {/* Stacked proportional cost-share bar */}
              <div
                aria-label="Estimated monthly cost share breakdown"
                className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-white/10"
              >
                {costRows.map((row) =>
                  row.pct > 0 ? (
                    <div
                      key={row.label}
                      className={`${row.color} h-full transition-all duration-300`}
                      style={{ width: `${row.pct}%` }}
                      title={`${row.label}: ${Math.round(row.pct)}%`}
                    />
                  ) : null
                )}
              </div>

              {/* Provider breakdown lines */}
              <div className="mt-5 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03]">
                {costRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: row.dot }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold text-white">
                          {row.label}
                        </div>
                        <div className="truncate text-[11px] text-[#E5E3DB]/60">
                          {row.meta}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 font-mono text-[12px] font-semibold tabular-nums text-[#FCE9DF]">
                      {fmtRange(row.range)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2 Card 1 (4 cols): LLM & Voice AI Pipeline */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#202310]/20 md:col-span-4">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
                <Cpu className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold text-[#202310]">
                LLM &amp; Voice AI Bills
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#73756D]">
                Silero VAD runs locally for free. You pay only for active speech processed by Sarvam STT/TTS and gpt-4o-mini tokens (with sarvam-105b failover).
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-semibold">
              <span className="rounded-md bg-[#F7F6F2] px-2 py-1 text-[#73756D]">VAD ₹0</span>
              <span className="text-[#E5E3DB]">→</span>
              <span className="rounded-md bg-[#F7F6F2] px-2 py-1 text-[#202310]">STT</span>
              <span className="text-[#E5E3DB]">→</span>
              <span className="rounded-md bg-[#FCE9DF] px-2 py-1 text-[#F45B2A]">LLM</span>
              <span className="text-[#E5E3DB]">→</span>
              <span className="rounded-md bg-[#F7F6F2] px-2 py-1 text-[#202310]">TTS</span>
            </div>
          </div>

          {/* Row 2 Card 2 (4 cols): Other Infra Expenses */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#202310]/20 md:col-span-4">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
                <HardDrive className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold text-[#202310]">
                Other Expenses to Plan
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#73756D]">
                Small operational items outside voice minutes—billed directly by each provider with no OrbitAI markup.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 font-mono text-[10.5px]">
              {[
                { k: "Domain", v: "~₹800/yr" },
                { k: "WhatsApp", v: "₹0.12–0.8/msg" },
                { k: "R2 Audio", v: "Off (₹0)" },
                { k: "SIP / DLT", v: "Carrier KYC" },
              ].map((item) => (
                <div
                  key={item.k}
                  className="flex items-center justify-between rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-2.5 py-1.5"
                >
                  <span className="text-[#73756D]">{item.k}</span>
                  <span className="font-semibold text-[#202310]">{item.v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Row 2 Card 3 (4 cols): 100% Ownership */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#202310]/20 md:col-span-4">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#202310] text-[#F7F6F2]">
                <KeyRound className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold text-[#202310]">
                100% Your Accounts &amp; Data
              </h3>
              <ul className="mt-3 space-y-1.5 text-[13px] text-[#73756D]">
                {[
                  "Your own API keys, DB & phone number",
                  "Local INR cost tracking in dashboard",
                  "No payment gateway or vendor lock-in",
                ].map((line) => (
                  <li key={line} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#F45B2A]" strokeWidth={2.5} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex gap-2">
              <a
                href="mailto:hello@orbitai.sultanx.dev?subject=OrbitAI%20Custom%20Setup"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#202310] px-4 py-2 text-[12px] font-semibold text-[#F7F6F2] transition hover:bg-[#313519]"
              >
                <Mail className="h-3.5 w-3.5 text-[#F45B2A]" />
                Request Setup
              </a>
              <Link
                href="/demo"
                className="inline-flex items-center justify-center gap-1 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-2 text-[12px] font-semibold text-[#202310] transition hover:border-[#202310]/30"
              >
                Demo
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-[#73756D]">
          Indicative INR estimates based on ~2-minute calls &amp; direct provider pricing &middot; zero hidden fees.
        </p>
      </div>
    </section>
  );
}
