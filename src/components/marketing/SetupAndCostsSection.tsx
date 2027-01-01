"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Play } from "lucide-react";

const LAUNCH_STEPS = [
  {
    day: "Day 1",
    title: "Connect your ad forms",
    desc: "Link your Facebook, Instagram, Google Ads, or website enquiry forms directly to OrbitAI.",
  },
  {
    day: "Day 2",
    title: "Add project facts & brochure",
    desc: "Add BHK pricing, RERA number, location pin, and brochure PDF for each property.",
  },
  {
    day: "Day 3",
    title: "Set up your business phone line",
    desc: "Connect your dedicated Indian calling number, SMS/email sender, and team alerts.",
  },
  {
    day: "Day 4–5",
    title: "Test calls & go live",
    desc: "Listen to test Hinglish conversations with your team, refine replies, and turn on 30-second callbacks.",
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
    label: "100",
    calls: 100,
    minutes: 200,
    ai: [500, 1000],
    sip: [120, 240],
    livekit: [0, 0],
    infra: [0, 0],
    note: "Great for pilot projects & starter campaigns",
  },
  {
    id: "500",
    label: "500",
    calls: 500,
    minutes: 1000,
    ai: [2500, 5000],
    sip: [600, 1200],
    livekit: [800, 1200],
    infra: [0, 1000],
    note: "Smoothly handles active residential launches",
  },
  {
    id: "1500",
    label: "1,500",
    calls: 1500,
    minutes: 3000,
    ai: [7500, 15000],
    sip: [1800, 3600],
    livekit: [1200, 2500],
    infra: [1500, 3000],
    note: "Built for multi-project brokerages & developers",
  },
  {
    id: "3000",
    label: "3,000",
    calls: 3000,
    minutes: 6000,
    ai: [15000, 30000],
    sip: [3600, 7200],
    livekit: [2500, 4500],
    infra: [2500, 5000],
    note: "Full-scale city sales teams",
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
  const perCallMin = Math.round(totalMin / preset.calls);
  const perCallMax = Math.round(totalMax / preset.calls);

  const aiMid = (preset.ai[0] + preset.ai[1]) / 2;
  const sipMid = (preset.sip[0] + preset.sip[1]) / 2;
  const lkMid = (preset.livekit[0] + preset.livekit[1]) / 2;
  const infraMid = (preset.infra[0] + preset.infra[1]) / 2;
  const sumMid = aiMid + sipMid + lkMid + infraMid || 1;

  const costRows = [
    {
      label: "Voice AI Calling",
      sub: "Speech understanding, natural Hinglish voice & replies",
      range: preset.ai,
      pct: (aiMid / sumMid) * 100,
      color: "#F45B2A",
    },
    {
      label: "India Phone Line & Minutes",
      sub: "Local outbound calling minutes (~₹0.6–₹1.2/min)",
      range: preset.sip,
      pct: (sipMid / sumMid) * 100,
      color: "#FF9B71",
    },
    {
      label: "Live Audio Capacity",
      sub: "Dedicated real-time calling capacity as volume grows",
      range: preset.livekit,
      pct: (lkMid / sumMid) * 100,
      color: "#FCE9DF",
    },
    {
      label: "Workspace & Hosting",
      sub: "Dashboard, lead history & brochure storage",
      range: preset.infra,
      pct: (infraMid / sumMid) * 100,
      color: "#8D9085",
    },
  ];

  return (
    <section id="setup-costs" className="relative scroll-mt-24 bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        {/* Clean Centered Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F45B2A]">
            Setup &amp; Running Costs
          </div>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#202310] sm:text-4xl lg:text-[42px]">
            Clear setup. Direct provider costs<span className="text-[#F45B2A]">.</span>
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#73756D] sm:text-[15.5px]">
            One custom deployment on your own accounts—pay AI, telephony, and servers directly with zero OrbitAI markup.
          </p>
        </div>

        {/* Sleek Top Highlight Strip (3 crisp stats, zero nested boxes) */}
        <div className="mt-10 grid divide-y divide-[#E5E3DB] overflow-hidden rounded-2xl border border-[#E5E3DB] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { value: "3–5 days", label: "Custom setup & go-live" },
            { value: "₹3.1 – ₹6.2", label: "Typical calling cost per min" },
            { value: "₹0 markup", label: "Billed directly by providers" },
          ].map((stat) => (
            <div key={stat.label} className="px-6 py-5 text-center">
              <div className="font-display text-2xl font-extrabold tracking-[-0.03em] tabular-nums text-[#202310] sm:text-[26px]">
                {stat.value}
              </div>
              <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#73756D]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Calm 2-Column Main Split: Airy Rollout Left + Interactive Cost Estimator Right */}
        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          {/* Left: Clean 4-Day Launch Rollout */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E5E3DB] bg-white p-7 sm:p-9 lg:col-span-5">
            <div>
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F45B2A]">
                How we launch it
              </div>
              <h3 className="mt-2.5 font-display text-2xl font-bold tracking-[-0.025em] text-[#202310]">
                Ready in a single week
              </h3>

              <ol className="relative mt-8 space-y-6">
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 left-[7px] top-2.5 w-px bg-[#E5E3DB]"
                />
                {LAUNCH_STEPS.map((step, i) => (
                  <li key={step.day} className="relative flex gap-4">
                    <span
                      aria-hidden="true"
                      className={`relative z-10 mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
                        i === LAUNCH_STEPS.length - 1
                          ? "border-[#F45B2A] bg-[#F45B2A]"
                          : "border-[#F45B2A] bg-white"
                      }`}
                    />
                    <div>
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#73756D]">
                        {step.day}
                      </div>
                      <div className="mt-0.5 text-[15px] font-semibold text-[#202310]">
                        {step.title}
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#73756D]">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-8 border-t border-[#E5E3DB] pt-5 flex items-center justify-between text-[13px]">
              <span className="text-[#73756D]">One-time setup fee</span>
              <span className="font-semibold text-[#202310]">Custom quoted</span>
            </div>
          </div>

          {/* Right: Sleek Dark Interactive Monthly Cost Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#202310] bg-[#202310] p-7 text-[#F7F6F2] shadow-[0_28px_64px_-36px_rgba(32,35,16,0.7)] sm:p-9 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#F45B2A]/22 blur-[90px]"
            />

            <div className="relative z-10">
              {/* Header + Segmented Calls Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FCE9DF]/85">
                  Monthly calls / volume
                </span>
                <div className="inline-flex rounded-full border border-white/15 bg-white/[0.05] p-1">
                  {VOLUME_PRESETS.map((v) => {
                    const active = v.id === preset.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedId(v.id)}
                        className={`cursor-pointer rounded-full px-3.5 py-1 font-mono text-[11px] font-semibold tabular-nums transition ${
                          active
                            ? "bg-[#F45B2A] text-white"
                            : "text-[#E5E3DB]/70 hover:text-white"
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hero Estimated Price */}
              <div className="mt-7">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold tracking-[-0.035em] tabular-nums text-white sm:text-[44px]">
                    {fmtInr(totalMin)} – {fmtInr(totalMax)}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#E5E3DB]/55">
                    / month
                  </span>
                </div>
                <p className="mt-2 text-[13px] text-[#E5E3DB]/72">
                  ~{fmtInr(perCallMin)}–{fmtInr(perCallMax)} per 2-min call &middot;{" "}
                  {preset.minutes.toLocaleString("en-IN")} mins total &middot; {preset.note}
                </p>
              </div>

              {/* Smooth Proportional Bar */}
              <div
                aria-label="Estimated cost share bar"
                className="mt-6 flex h-2 w-full overflow-hidden rounded-full bg-white/10"
              >
                {costRows.map((row) =>
                  row.pct > 0 ? (
                    <div
                      key={row.label}
                      className="h-full transition-all duration-300"
                      style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                      title={`${row.label}: ${Math.round(row.pct)}%`}
                    />
                  ) : null
                )}
              </div>

              {/* Open Hairline-Divided Provider Rows */}
              <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {costRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: row.color }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-semibold text-white">
                          {row.label}
                        </div>
                        <div className="truncate text-[11.5px] text-[#E5E3DB]/58">
                          {row.sub}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[12.5px] font-semibold tabular-nums text-[#FCE9DF]">
                      {fmtRange(row.range)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quiet inline footnote of extra items */}
            <p className="relative z-10 mt-5 text-[11px] leading-relaxed text-[#E5E3DB]/60">
              Also consider: Custom domain ~₹800/yr &middot; SMS ~₹0.15–0.25/msg &middot; Instant team alerts (₹0) &middot; Optional call recordings &middot; Standard Indian telecom KYC.
            </p>
          </div>
        </div>

        {/* Clean Full-Width Ownership & Action Bar */}
        <div className="mt-5 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#E5E3DB] bg-white px-6 py-5 sm:flex-row sm:items-center sm:px-8">
          <div className="flex items-start gap-3.5 sm:items-center">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#202310] text-white">
              <KeyRound className="h-4.5 w-4.5" />
            </span>
            <div>
              <div className="font-display text-[15px] font-bold text-[#202310]">
                100% your own accounts, buyer data &amp; phone number.
              </div>
              <div className="text-[13px] text-[#73756D]">
                No lock-in, no hidden markups, and clear monthly spend tracking in your dashboard.
              </div>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <a
              href="#sample-call"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-5 py-2.5 text-[12.5px] font-semibold text-[#202310] transition hover:border-[#202310]/30"
            >
              <Play className="h-3 w-3 fill-[#202310] text-[#202310]" />
              Sample Call
            </a>
            <Link
              href="/request-access"
              className="group inline-flex items-center justify-center gap-2 rounded-[14px] border border-white/15 bg-[#202310] px-5 py-2.5 text-[12.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_8px_18px_-10px_rgba(32,35,16,0.5)] transition hover:bg-[#2c3017]"
            >
              Request early access
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
