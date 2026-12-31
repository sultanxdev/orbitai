"use client";

import { useCallback, useEffect, useState } from "react";
import { Clock, Gauge, IndianRupee, PhoneCall, RefreshCw } from "lucide-react";

interface UsagePayload {
  ratePerMinuteInr: number;
  totals: {
    callsTracked: number;
    minutes: number;
    estimatedCostInr: number;
  };
  records: Array<{
    id: string;
    minutes: number;
    amountInr: number;
    createdAt: string;
    call: {
      roomName: string;
      direction: string;
      durationSec: number;
      lead: { name: string; phone: string } | null;
    };
  }>;
}

export function BillingClient() {
  const [data, setData] = useState<UsagePayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/billing");
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
          <div className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
          <div className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
            Call Usage &amp; Cost Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Local PostgreSQL tracking of minutes and estimated calling cost (rounded to 30-second pulses). No payment gateway active.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.06]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="saas-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Estimated Rate</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-300">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-white tabular-nums">
            ₹{data?.ratePerMinuteInr ?? 4}{" "}
            <span className="text-sm font-normal text-slate-400">/ min</span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Editable inside Property Data settings
          </div>
        </div>

        <div className="saas-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Minutes</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/20 bg-sky-500/10 text-sky-400">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-sky-300 tabular-nums">
            {data?.totals.minutes ?? 0} min
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {data?.totals.callsTracked ?? 0} calls tracked locally
          </div>
        </div>

        <div className="saas-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Estimated Total Cost</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <Gauge className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-emerald-400 tabular-nums">
            ₹{data?.totals.estimatedCostInr ?? 0}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Internal estimate (LiveKit + Sarvam + LLM)
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="saas-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-white">Call Usage Log</h2>
            <p className="text-xs text-slate-500">Latest 50 completed voice calls</p>
          </div>
          <PhoneCall className="h-4 w-4 text-slate-500" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Call / Lead</th>
                <th className="px-5 py-3">Direction</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">Counted Minutes</th>
                <th className="px-5 py-3 text-right">Est. Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {(data?.records ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-400">
                    No calls logged yet. Complete a browser demo or live SIP call to track usage here.
                  </td>
                </tr>
              ) : (
                (data?.records ?? []).map((r) => (
                  <tr key={r.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 text-xs">
                      <div className="font-semibold text-white">
                        {r.call.lead?.name || "Demo Caller"}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {r.call.roomName}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                        {r.call.direction}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                      {r.call.durationSec}s
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-white tabular-nums">
                      {r.minutes} min
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-medium text-emerald-300 tabular-nums">
                      ₹{r.amountInr}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
