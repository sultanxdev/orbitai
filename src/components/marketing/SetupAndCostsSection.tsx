"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const LAUNCH_STEPS = [
  { day: "Day 1", title: "Connect your ad forms" },
  { day: "Day 2", title: "Add project details & brochure" },
  { day: "Day 3", title: "Activate India calling number" },
  { day: "Day 4–5", title: "Test Hinglish calls & go live" },
];

interface VolumePreset {
  id: string;
  label: string;
  calls: number;
  ai: [number, number];
  phone: [number, number];
  hosting: [number, number];
}

const VOLUME_PRESETS: VolumePreset[] = [
  { id: "100", label: "100", calls: 100, ai: [500, 1000], phone: [120, 240], hosting: [0, 0] },
  { id: "500", label: "500", calls: 500, ai: [2500, 5000], phone: [600, 1200], hosting: [800, 2200] },
  { id: "1500", label: "1,500", calls: 1500, ai: [7500, 15000], phone: [1800, 3600], hosting: [2700, 5500] },
  { id: "3000", label: "3,000", calls: 3000, ai: [15000, 30000], phone: [3600, 7200], hosting: [5000, 9500] },
];

function fmtInr(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function SetupAndCostsSection() {
  const [selectedId, setSelectedId] = useState("500");
  const preset = VOLUME_PRESETS.find((v) => v.id === selectedId) ?? VOLUME_PRESETS[1];

  const totalMin = preset.ai[0] + preset.phone[0] + preset.hosting[0];
  const totalMax = preset.ai[1] + preset.phone[1] + preset.hosting[1];
  const perCallMin = Math.round(totalMin / preset.calls);
  const perCallMax = Math.round(totalMax / preset.calls);

  const aiMid = (preset.ai[0] + preset.ai[1]) / 2;
  const phoneMid = (preset.phone[0] + preset.phone[1]) / 2;
  const hostMid = (preset.hosting[0] + preset.hosting[1]) / 2;
  const sum = aiMid + phoneMid + hostMid || 1;

  const segments = [
    { label: "Voice AI", range: preset.ai, pct: (aiMid / sum) * 100, color: "#F45B2A" },
    { label: "Phone Line", range: preset.phone, pct: (phoneMid / sum) * 100, color: "#FFFFFF" },
    { label: "Hosting", range: preset.hosting, pct: (hostMid / sum) * 100, color: "#73756D" },
  ];

  return (
    <section id="setup-costs" className="relative scroll-mt-24 bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-22 lg:px-10">
        <div className="mx-auto max-w-xl text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F45B2A]">
            Setup &amp; Costs
          </div>
          <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#202310] sm:text-4xl">
            Live in 5 days. Simple, direct costs<span className="text-[#F45B2A]">.</span>
          </h2>
        </div>

        <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-12">
          {/* Left: Clean Visual 4-Step Launch Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E5E3DB] bg-white p-7 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[#202310]">
                  Launch timeline
                </h3>
                <span className="rounded-full bg-[#F7F6F2] px-3 py-1 font-mono text-[10.5px] font-semibold text-[#202310]">
                  3–5 days
                </span>
              </div>

              <div className="relative mt-6 space-y-4">
                <span
                  aria-hidden="true"
                  className="absolute bottom-4 left-[13px] top-4 w-px bg-[#E5E3DB]"
                />
                {LAUNCH_STEPS.map((step, i) => (
                  <div key={step.day} className="relative flex items-center gap-3.5">
                    <span
                      className={`relative z-10 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                        i === LAUNCH_STEPS.length - 1
                          ? "bg-[#202310] text-white"
                          : "border border-[#E5E3DB] bg-white text-[#202310]"
                      }`}
                    >
                      {i === LAUNCH_STEPS.length - 1 ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </span>
                    <div className="flex flex-1 items-center justify-between gap-2 rounded-xl border border-[#E5E3DB]/70 bg-[#FAF9F5] px-3.5 py-2.5">
                      <span className="text-[13.5px] font-semibold text-[#202310]">
                        {step.title}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-[#73756D]">
                        {step.day}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#E5E3DB] pt-4 text-xs text-[#73756D]">
              <span>One-time custom setup</span>
              <span className="font-semibold text-[#202310]">₹0 hidden markup</span>
            </div>
          </div>

          {/* Right: Sleek Visual Cost Estimator Card */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#202310] bg-[#202310] p-7 text-[#F7F6F2] shadow-[0_24px_60px_-34px_rgba(32,35,16,0.65)] sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#E5E3DB]/80">
                  Monthly calls
                </span>
                <div className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-1">
                  {VOLUME_PRESETS.map((v) => {
                    const active = v.id === preset.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedId(v.id)}
                        className={`cursor-pointer rounded-full px-3.5 py-1 font-mono text-[11px] font-semibold tabular-nums transition ${
                          active ? "bg-[#F45B2A] text-white" : "text-[#E5E3DB]/70 hover:text-white"
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-4xl font-extrabold tracking-[-0.035em] tabular-nums text-white sm:text-[46px]">
                  {fmtInr(totalMin)} – {fmtInr(totalMax)}
                </span>
                <span className="font-mono text-xs uppercase tracking-wider text-[#E5E3DB]/55">
                  / month
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#E5E3DB]/70">
                Approx. <strong className="text-white">{fmtInr(perCallMin)}–{fmtInr(perCallMax)}</strong> per 2-minute call · billed directly to your accounts.
              </p>

              {/* Visual Cost Breakdown Bar */}
              <div className="mt-7 flex h-3 w-full gap-1 overflow-hidden rounded-full bg-white/10 p-0.5">
                {segments.map((seg) =>
                  seg.pct > 0 ? (
                    <div
                      key={seg.label}
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                    />
                  ) : null
                )}
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {segments.map((seg) => (
                  <div
                    key={seg.label}
                    className="rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-3"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-[#E5E3DB]/70">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.label}
                    </div>
                    <div className="mt-1 font-mono text-xs font-semibold tabular-nums text-white">
                      {seg.range[1] === 0
                        ? "₹0"
                        : `${fmtInr(seg.range[0])}–${fmtInr(seg.range[1])}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <span className="text-xs text-[#E5E3DB]/65">
                Own your number, leads &amp; accounts · No lock-in
              </span>
              <Link
                href="/request-access"
                className="group inline-flex items-center gap-2 rounded-[12px] bg-white px-4 py-2 text-xs font-semibold text-[#202310] transition hover:bg-[#F7F6F2]"
              >
                Request early access
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
