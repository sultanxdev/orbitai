"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Award,
  Calendar,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface SeriesPoint {
  label: string;
  leads: number;
  previous: number;
  calls: number;
}

interface SourceBucket {
  label: string;
  count: number;
  pct: number;
}

interface HourBucket {
  hour: number;
  label: string;
  count: number;
}

interface AnalyticsSeriesPayload {
  days: number;
  rangeLabel: string;
  totalCurrent: number;
  totalPrev: number;
  totalCallsCurrent: number;
  deltaPct: number;
  totalSources: number;
  series: SeriesPoint[];
  sources: SourceBucket[];
  hourlyCalls: HourBucket[];
}

const SOURCE_COLORS = [
  "var(--orbit-accent)",
  "#F8FAFC",
  "#64748B",
  "#334155",
];

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export function AnalyticsOverviewSection() {
  const [days, setDays] = useState<7 | 14 | 30>(7);
  const [source, setSource] = useState<string>("ALL");
  const [data, setData] = useState<AnalyticsSeriesPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/dashboard/analytics-series?days=${days}&source=${encodeURIComponent(source)}`
      );
      if (!res.ok) return;
      const json = (await res.json()) as AnalyticsSeriesPayload;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, [days, source]);

  useEffect(() => {
    void load();
  }, [load]);

  const series = data?.series ?? [];
  const maxVal = Math.max(
    4,
    ...series.map((p) => Math.max(p.leads, p.previous, p.calls))
  );

  // SVG coordinate space for the dual trend chart
  const W = 560;
  const H = 190;
  const PAD_L = 32;
  const PAD_R = 14;
  const PAD_T = 18;
  const PAD_B = 12;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const toCoords = (vals: number[]) =>
    vals.map((v, i) => ({
      x:
        vals.length <= 1
          ? PAD_L + plotW / 2
          : PAD_L + (i / (vals.length - 1)) * plotW,
      y: PAD_T + plotH - (v / maxVal) * plotH,
    }));

  const currentPts = toCoords(series.map((p) => p.leads));
  const prevPts = toCoords(series.map((p) => p.previous));
  const currentLine = buildSmoothPath(currentPts);
  const prevLine = buildSmoothPath(prevPts);
  const areaPath =
    currentPts.length > 0
      ? `${currentLine} L ${currentPts[currentPts.length - 1].x} ${PAD_T + plotH} L ${currentPts[0].x} ${PAD_T + plotH} Z`
      : "";

  const activeIdx =
    hoverIdx !== null && series[hoverIdx]
      ? hoverIdx
      : series.length > 0
        ? series.reduce((best, p, i, arr) => (p.leads >= arr[best].leads ? i : best), 0)
        : null;

  // Donut calculations
  const donutRadius = 46;
  const donutCirc = 2 * Math.PI * donutRadius;
  const sources = data?.sources ?? [];
  const topSource = sources[0];
  let cumulative = 0;

  // Hourly bar chart calculations
  const hourly = data?.hourlyCalls ?? [];
  const maxHour = Math.max(1, ...hourly.map((h) => h.count));
  const peakHour = hourly.reduce<HourBucket | null>(
    (best, h) => (!best || h.count > best.count ? h : best),
    null
  );

  const labelStep = series.length > 14 ? 5 : series.length > 7 ? 2 : 1;

  return (
    <section className="space-y-4">
      {/* Header & Filters Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-white">
            Analytics Overview
          </h2>
          <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
            {data?.rangeLabel ?? "Loading window..."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0b1019] px-2.5 py-1.5 text-xs text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-white" />
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              aria-label="Filter by lead source"
              className="bg-transparent text-xs font-medium text-white outline-none"
            >
              <option value="ALL" className="bg-[#0b1019]">All Sources</option>
              <option value="Meta Ads" className="bg-[#0b1019]">Meta Ads</option>
              <option value="Google Ads" className="bg-[#0b1019]">Google Ads</option>
              <option value="Website" className="bg-[#0b1019]">Website</option>
              <option value="Other" className="bg-[#0b1019]">Other</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#0b1019] p-1">
            <Calendar className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-white" />
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  days === d
                    ? "accent-bg text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Card Analytics Row */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Card 1: Dual Trend Area/Line Chart (6 cols) */}
        <div className="saas-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.08] text-white">
                <Activity className="h-4.5 w-4.5" />
              </span>
              <div>
                <div className="text-xs text-slate-400">Enquiries Trend</div>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">
                    {loading && !data ? "—" : data?.totalCurrent ?? 0}
                  </span>
                  {data && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        data.deltaPct >= 0
                          ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          : "border border-rose-500/30 bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {data.deltaPct >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {data.deltaPct >= 0 ? `+${data.deltaPct}%` : `${data.deltaPct}%`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="accent-bg h-2 w-2 rounded-full" />
                Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-500" />
                Previous
              </span>
            </div>
          </div>

          <div className="relative mt-4">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-48 w-full overflow-visible"
              onMouseLeave={() => setHoverIdx(null)}
            >
              <defs>
                <linearGradient id="orbit-trend-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--orbit-accent)" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="var(--orbit-accent)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = PAD_T + plotH * t;
                const val = Math.round(maxVal * (1 - t));
                return (
                  <g key={t}>
                    <line
                      x1={PAD_L}
                      y1={y}
                      x2={W - PAD_R}
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray={t === 1 ? undefined : "3 4"}
                    />
                    <text
                      x={PAD_L - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-500 text-[9px] font-mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#orbit-trend-fill)" />}
              {prevLine && (
                <path
                  d={prevLine}
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              )}
              {currentLine && (
                <path
                  d={currentLine}
                  fill="none"
                  stroke="var(--orbit-accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              )}

              {activeIdx !== null && currentPts[activeIdx] && (
                <g>
                  <line
                    x1={currentPts[activeIdx].x}
                    y1={PAD_T}
                    x2={currentPts[activeIdx].x}
                    y2={PAD_T + plotH}
                    stroke="rgba(255,255,255,0.16)"
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx={currentPts[activeIdx].x}
                    cy={currentPts[activeIdx].y}
                    r="4.5"
                    fill="#06090f"
                    stroke="var(--orbit-accent)"
                    strokeWidth="2.5"
                  />
                  {prevPts[activeIdx] && (
                    <circle
                      cx={prevPts[activeIdx].x}
                      cy={prevPts[activeIdx].y}
                      r="3"
                      fill="#06090f"
                      stroke="#94A3B8"
                      strokeWidth="1.8"
                    />
                  )}
                </g>
              )}

              {currentPts.map((pt, i) => (
                <rect
                  key={series[i]?.label ?? i}
                  x={pt.x - plotW / Math.max(2, currentPts.length * 2)}
                  y={PAD_T}
                  width={plotW / Math.max(1, currentPts.length)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              ))}
            </svg>

            {activeIdx !== null && series[activeIdx] && (
              <div className="pointer-events-none absolute right-2 top-1 rounded-xl border border-white/[0.12] bg-[#0f1623]/95 px-3 py-2 text-[11px] shadow-xl">
                <div className="font-mono text-[10px] text-slate-400">
                  {series[activeIdx].label}
                </div>
                <div className="mt-0.5 font-semibold text-white tabular-nums">
                  {series[activeIdx].leads} enquiries · {series[activeIdx].calls} calls
                </div>
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between px-4 font-mono text-[9.5px] text-slate-500">
            {series.map((p, i) =>
              i % labelStep === 0 || i === series.length - 1 ? (
                <span
                  key={p.label}
                  className={i === activeIdx ? "font-semibold text-white" : ""}
                >
                  {p.label}
                </span>
              ) : (
                <span key={p.label} className="hidden" />
              )
            )}
          </div>
        </div>

        {/* Card 2: Lead Sources Donut (3 cols) */}
        <div className="saas-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Lead Sources</h3>
            <span className="font-mono text-[10px] text-slate-500">{days}d</span>
          </div>

          <div className="my-4 flex flex-col items-center justify-center">
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={donutRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="12"
                />
                {data && data.totalSources > 0 &&
                  sources.map((bucket, idx) => {
                    if (bucket.count <= 0) return null;
                    const frac = bucket.count / data.totalSources;
                    const segLen = frac * donutCirc;
                    const dashOffset = -cumulative * donutCirc;
                    cumulative += frac;
                    return (
                      <circle
                        key={bucket.label}
                        cx="60"
                        cy="60"
                        r={donutRadius}
                        fill="none"
                        stroke={SOURCE_COLORS[idx % SOURCE_COLORS.length]}
                        strokeWidth="12"
                        strokeDasharray={`${segLen} ${donutCirc}`}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="butt"
                      />
                    );
                  })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-semibold text-white tabular-nums">
                  {data?.totalSources ?? 0}
                </span>
                <span className="text-[10px] text-slate-400">enquiries</span>
              </div>
            </div>

            <span className="mt-3 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-[10.5px] font-semibold text-slate-200">
              {topSource && topSource.count > 0
                ? `Top: ${topSource.label} (${topSource.pct}%)`
                : "No enquiries yet"}
            </span>
          </div>

          <div className="space-y-2 border-t border-white/[0.06] pt-3 text-xs">
            {(sources.length > 0
              ? sources
              : [
                  { label: "Meta Ads", count: 0, pct: 0 },
                  { label: "Google Ads", count: 0, pct: 0 },
                  { label: "Website", count: 0, pct: 0 },
                ]
            )
              .slice(0, 3)
              .map((s, idx) => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-slate-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: SOURCE_COLORS[idx % SOURCE_COLORS.length],
                      }}
                    />
                    {s.label}
                  </span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {s.pct}%
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Card 3: Calls by IST Hour (3 cols) */}
        <div className="saas-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Calls by Hour</h3>
            <span className="font-mono text-[10px] text-slate-500">IST</span>
          </div>

          <div className="mt-5 flex h-36 items-end justify-between gap-1.5 px-1">
            {(hourly.length > 0
              ? hourly
              : Array.from({ length: 12 }, (_, i) => ({
                  hour: 9 + i,
                  label: String(9 + i).padStart(2, "0"),
                  count: 0,
                }))
            ).map((h) => {
              const isPeak =
                peakHour !== null && peakHour.count > 0 && h.hour === peakHour.hour;
              const pct = h.count > 0 ? Math.max(16, (h.count / maxHour) * 100) : 8;
              return (
                <div
                  key={h.hour}
                  className="relative flex h-full flex-1 flex-col items-center justify-end"
                  title={`${h.label}:00 IST — ${h.count} calls`}
                >
                  {isPeak && (
                    <span className="mb-1 rounded bg-[#0f1623] border border-white/[0.15] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white tabular-nums">
                      {h.count}
                    </span>
                  )}
                  <div
                    className={`w-full max-w-[10px] rounded-full transition-all duration-300 ${
                      isPeak ? "accent-bg" : h.count > 0 ? "bg-white/30" : "bg-white/[0.08]"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="mt-1.5 font-mono text-[8.5px] text-slate-500">
                    {h.hour % 2 === 1 ? h.label : ""}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-white/[0.06] pt-3.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.08] text-white">
              <Award className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">
                {peakHour && peakHour.count > 0
                  ? `Peak: ${peakHour.label}:00 IST`
                  : "Ready for calls"}
              </div>
              <div className="truncate text-[10.5px] text-slate-500">
                {data && data.totalCallsCurrent > 0
                  ? `${data.totalCallsCurrent} calls in last ${days} days`
                  : "Run a test call to track peak hours"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
