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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Call & Lead Analytics</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track total calls, AI agent calls, hot buyers, and your highest-priority lead.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard icon={PhoneCall} label="Total Calls" value={stats ? String(stats.totalCalls) : "—"} sub={stats ? `${stats.aiCalls} AI SIP • ${stats.demoCalls} web demos` : ""} />
        <StatCard icon={Flame} label="Hot Leads" value={stats ? String(stats.hotLeads) : "—"} sub={stats ? `${stats.totalLeads} total leads captured` : ""} accent="text-rose-400" />
        <StatCard icon={CalendarCheck} label="Site Visits Booked" value={stats ? String(stats.visitsBooked) : "—"} sub="Ready for sales team follow-up" accent="text-emerald-400" />
        <StatCard icon={Clock} label="Avg Call Duration" value={stats ? `${stats.avgDurationSec}s` : "—"} sub="180s max call safety cap" accent="text-sky-400" />
        <StatCard icon={PhoneCall} label="AI Agent Minutes" value={stats ? `${stats.totalMinutes} min` : "—"} sub="Rounded to 30-second pulses" accent="text-indigo-400" />
        <StatCard icon={IndianRupee} label="Usage Total (Dodo)" value={stats ? `₹${stats.totalUsageInr}` : "—"} sub="Pay-per-minute usage tracking" accent="text-amber-400" />
      </div>

      {/* Best Lead Spotlight */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/30 to-slate-900/90 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <Crown className="h-4 w-4" /> Best Lead Right Now
          </div>
          {data?.bestLead && (
            <span className="rounded-full bg-rose-500/20 px-3 py-0.5 text-xs font-bold text-rose-300">
              {data.bestLead.heat} • {data.bestLead.score}/100
            </span>
          )}
        </div>

        {loading ? (
          <p className="mt-3 text-sm text-slate-400">Analyzing lead scores...</p>
        ) : data?.bestLead ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="text-xs text-slate-400">Buyer</div>
              <div className="mt-1 text-base font-bold text-white">{data.bestLead.name}</div>
              <div className="font-mono text-xs text-slate-300">{data.bestLead.phone}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Property Match</div>
              <div className="mt-1 text-sm font-medium text-slate-100">
                {data.bestLead.bhk || "—"} • {data.bestLead.budget || "—"}
              </div>
              <div className="text-xs text-slate-400">{data.bestLead.purpose || "Intent pending"}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Site Visit</div>
              <div className="mt-1 text-sm font-semibold text-emerald-300">
                {data.bestLead.visitSlot || "Not booked yet"}
              </div>
            </div>
            <div className="flex items-center sm:justify-end">
              <Link
                href="/dashboard/leads"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                Open Lead Details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {data.bestLead.calls[0]?.summary && (
              <div className="rounded-xl bg-slate-950/70 p-3 text-xs text-slate-300 sm:col-span-2 lg:col-span-4">
                <strong className="text-slate-100">AI Call Summary:</strong>{" "}
                {data.bestLead.calls[0].summary}
              </div>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-400">
            No active leads yet. Run a live call in <Link href="/demo" className="text-emerald-400 underline">/demo</Link> or connect your Meta Lead Ad webhook.
          </p>
        )}
      </div>

      {/* Recent Call Summaries */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Recent Qualified Leads & Summaries</h2>
          <Link href="/dashboard/leads" className="text-xs font-medium text-emerald-400 hover:underline">
            View all →
          </Link>
        </div>

        <div className="space-y-3">
          {(data?.leads ?? []).slice(0, 5).map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
            >
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-white">{lead.name}</span>
                  <span className="font-mono text-xs text-slate-400">{lead.phone}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      lead.heat === "HOT"
                        ? "bg-rose-500/20 text-rose-300"
                        : lead.heat === "WARM"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-700 text-slate-300"
                    }`}
                  >
                    {lead.heat} ({lead.score})
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  {lead.calls[0]?.summary || "No AI summary recorded yet."}
                </p>
              </div>
              <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200">
                {lead.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = "text-emerald-400",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <Icon className={`h-4 w-4 ${accent}`} />
      </div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}
