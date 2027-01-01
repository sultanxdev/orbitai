"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Crown,
  Flame,
  IndianRupee,
  PhoneCall,
  RefreshCw,
  Timer,
  TrendingUp,
} from "lucide-react";

interface CallSummary {
  id: string;
  durationSec: number;
  summary: string | null;
  createdAt: string;
}

interface LeadItem {
  id: string;
  name: string;
  phone: string;
  bhk: string | null;
  budget: string | null;
  purpose: string | null;
  visitSlot: string | null;
  status: string;
  score: number;
  heat: string;
  calls: CallSummary[];
}

interface DashboardPayload {
  analytics: {
    totalLeads: number;
    totalCalls: number;
    aiCalls: number;
    demoCalls: number;
    hotLeads: number;
    visitsBooked: number;
    avgDurationSec: number;
    totalMinutes: number;
    totalUsageInr: number;
  };
  bestLead: LeadItem | null;
  leads: LeadItem[];
}

export function OverviewClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/leads");
      if (!res.ok) throw new Error("Could not load dashboard analytics");
      setData(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Load failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const stats = data?.analytics;
  const hotRate =
    stats && stats.totalLeads > 0 ? Math.round((stats.hotLeads / stats.totalLeads) * 100) : 0;
  const visitRate =
    stats && stats.totalLeads > 0 ? Math.round((stats.visitsBooked / stats.totalLeads) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
            Call &amp; Lead Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time overview of Hinglish AI calls, hot buyer pipeline, and metered minutes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/[0.2] hover:bg-white/[0.06] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={PhoneCall}
          label="Total Calls"
          value={stats ? String(stats.totalCalls) : "—"}
          sub={stats ? `${stats.aiCalls} AI SIP · ${stats.demoCalls} web demos` : "Loading..."}
          tone="emerald"
          loading={loading && !stats}
        />
        <StatCard
          icon={Flame}
          label="Hot Leads"
          value={stats ? String(stats.hotLeads) : "—"}
          sub={stats ? `${hotRate}% of ${stats.totalLeads} total leads` : "Loading..."}
          tone="rose"
          loading={loading && !stats}
        />
        <StatCard
          icon={CalendarCheck}
          label="Site Visits Booked"
          value={stats ? String(stats.visitsBooked) : "—"}
          sub={stats ? `${visitRate}% visit conversion rate` : "Loading..."}
          tone="sky"
          loading={loading && !stats}
        />
        <StatCard
          icon={Timer}
          label="Avg Call Duration"
          value={stats ? `${stats.avgDurationSec}s` : "—"}
          sub="180s hard safety cap per call"
          tone="indigo"
          loading={loading && !stats}
        />
        <StatCard
          icon={Clock}
          label="Billed Minutes"
          value={stats ? `${stats.totalMinutes} min` : "—"}
          sub="Rounded to 30-second pulses"
          tone="slate"
          loading={loading && !stats}
        />
        <StatCard
          icon={IndianRupee}
          label="Estimated Call Cost"
          value={stats ? `₹${stats.totalUsageInr}` : "—"}
          sub="Local API/telephony cost estimate"
          tone="amber"
          loading={loading && !stats}
        />
      </div>

      {/* Pipeline Funnel Strip */}
      {stats && stats.totalLeads > 0 && (
        <div className="saas-card rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              Lead Conversion Funnel
            </span>
            <span className="text-slate-500 tabular-nums">
              {stats.totalLeads} captured → {stats.hotLeads} hot → {stats.visitsBooked} visits
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <FunnelBar label="Captured" count={stats.totalLeads} total={stats.totalLeads} barClass="bg-slate-400" />
            <FunnelBar label="Hot Buyers" count={stats.hotLeads} total={stats.totalLeads} barClass="bg-rose-400" />
            <FunnelBar label="Visits Booked" count={stats.visitsBooked} total={stats.totalLeads} barClass="bg-emerald-400" />
          </div>
        </div>
      )}

      {/* Best Lead Spotlight */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-950/25 via-[#0b1019] to-[#0b1019] p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/15">
              <Crown className="h-4 w-4" />
            </span>
            Best Lead Right Now
          </div>
          {data?.bestLead && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300 tabular-nums">
              <Flame className="h-3 w-3" />
              {data.bestLead.heat} · {data.bestLead.score}/100
            </span>
          )}
        </div>

        {loading && !data ? (
          <div className="mt-4 h-16 animate-pulse rounded-xl bg-white/[0.04]" />
        ) : data?.bestLead ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Buyer
              </div>
              <div className="mt-1 text-base font-semibold text-white">{data.bestLead.name}</div>
              <div className="font-mono text-xs text-slate-400">{data.bestLead.phone}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Property Match
              </div>
              <div className="mt-1 text-sm font-medium text-slate-100">
                {data.bestLead.bhk || "—"} · {data.bestLead.budget || "—"}
              </div>
              <div className="text-xs text-slate-400">
                {data.bestLead.purpose || "Intent pending"}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Site Visit
              </div>
              <div className="mt-1 text-sm font-semibold text-emerald-300">
                {data.bestLead.visitSlot || "Not booked yet"}
              </div>
              <div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-400"
                  style={{ width: `${Math.min(100, data.bestLead.score)}%` }}
                />
              </div>
            </div>
            <div className="flex items-center sm:justify-end">
              <Link
                href="/dashboard/leads"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-300"
              >
                Open Lead Details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {data.bestLead.calls[0]?.summary && (
              <div className="rounded-xl border border-white/[0.06] bg-[#06090f]/75 p-3.5 text-xs leading-relaxed text-slate-300 sm:col-span-2 lg:col-span-4">
                <strong className="font-semibold text-slate-100">AI Call Summary:</strong>{" "}
                {data.bestLead.calls[0].summary}
              </div>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-400">
            No active leads yet. Run a live call in{" "}
            <Link href="/dashboard/demo" className="font-medium text-emerald-400 hover:underline">
              Live Voice Demo
            </Link>{" "}
            or connect your Meta / Google Ads lead webhook.
          </p>
        )}
      </div>

      {/* Recent Qualified Leads */}
      <div className="saas-card rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Recent Qualified Leads
            </h2>
            <p className="text-xs text-slate-500">Top 5 leads ordered by score</p>
          </div>
          <Link
            href="/dashboard/leads"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 transition hover:text-emerald-300"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {(data?.leads ?? []).length === 0 && !loading ? (
          <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#06090f]/50 py-10 text-center text-sm text-slate-400">
            No leads captured yet. Start a test call from Live Voice Demo.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {(data?.leads ?? []).slice(0, 5).map((lead) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-1 last:pb-0"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{lead.name}</span>
                    <span className="font-mono text-xs text-slate-500">{lead.phone}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                        lead.heat === "HOT"
                          ? "bg-rose-500/15 text-rose-300"
                          : lead.heat === "WARM"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-slate-700/60 text-slate-300"
                      }`}
                    >
                      {lead.heat} · {lead.score}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {lead.calls[0]?.summary || "No AI summary recorded yet."}
                  </p>
                </div>
                <span className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] font-medium text-slate-200">
                  {lead.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const TONE_MAP = {
  emerald: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
  rose: "border-rose-500/20 bg-rose-500/10 text-rose-400",
  sky: "border-sky-500/20 bg-sky-500/10 text-sky-400",
  indigo: "border-indigo-500/20 bg-indigo-500/10 text-indigo-400",
  amber: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  slate: "border-white/[0.08] bg-white/[0.04] text-slate-300",
} as const;

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
  loading,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
  tone: keyof typeof TONE_MAP;
  loading?: boolean;
}) {
  return (
    <div className="saas-card saas-card-hover rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${TONE_MAP[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      {loading ? (
        <div className="mt-3 h-7 w-20 animate-pulse rounded-lg bg-white/[0.06]" />
      ) : (
        <div className="mt-2.5 text-2xl font-semibold tracking-tight text-white tabular-nums">
          {value}
        </div>
      )}
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

function FunnelBar({
  label,
  count,
  total,
  barClass,
}: {
  label: string;
  count: number;
  total: number;
  barClass: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#06090f]/70 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono font-medium text-white tabular-nums">
          {count} ({pct}%)
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
