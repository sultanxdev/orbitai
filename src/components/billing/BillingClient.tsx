"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, CreditCard, ExternalLink, IndianRupee, RefreshCw } from "lucide-react";

interface BillingPayload {
  ratePerMinuteInr: number;
  dodoConfigured: boolean;
  dodoCustomerId: string | null;
  totals: {
    callsBilled: number;
    minutes: number;
    amountInr: number;
  };
  records: Array<{
    id: string;
    dodoEventId: string;
    minutes: number;
    amountInr: number;
    reportedToDodo: boolean;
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
  const [data, setData] = useState<BillingPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);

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
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("checkout") === "success") {
        setCheckoutSuccess(true);
      }
    }
    void load();
  }, [load]);

  const openCheckout = async () => {
    setBusy(true);
    setNotice(null);
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    const json = await res.json();
    setBusy(false);
    if (!res.ok || !json.checkoutUrl) {
      setNotice({
        text: json.error || "Could not create Dodo checkout session.",
        tone: "warn",
      });
      return;
    }
    window.location.href = json.checkoutUrl;
  };

  const retrySync = async () => {
    setSyncing(true);
    setNotice(null);
    const res = await fetch("/api/billing/retry", { method: "POST" });
    const json = await res.json();
    setSyncing(false);
    if (!res.ok) {
      setNotice({ text: json.error || "Retry failed.", tone: "warn" });
      return;
    }
    setNotice({
      text:
        json.synced > 0
          ? `Synced ${json.synced} pending usage event(s) to Dodo Payments.`
          : json.reason || "No pending usage events could be synced right now.",
      tone: json.synced > 0 ? "ok" : "warn",
    });
    void load();
  };

  const unsyncedCount = (data?.records ?? []).filter((r) => !r.reportedToDodo).length;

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
            Dodo Payments Usage Billing
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Metered per-minute billing (30-second pulses) with idempotent Dodo event ingestion.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {unsyncedCount > 0 && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => void retrySync()}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
              Sync {unsyncedCount} Pending
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void openCheckout()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {busy ? "Opening Dodo..." : "Activate Per-Minute Plan"}
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {checkoutSuccess && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
          Checkout completed! Your Dodo customer ID will link automatically once the verified webhook arrives.
        </div>
      )}

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.tone === "ok"
              ? "border-emerald-500/35 bg-emerald-950/40 text-emerald-200"
              : "border-amber-500/35 bg-amber-950/40 text-amber-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="saas-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Rate Per Minute</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-300">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-white tabular-nums">
            ₹{data?.ratePerMinuteInr ?? 4}{" "}
            <span className="text-sm font-normal text-slate-400">/ min</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
            <span
              className={`h-1.5 w-1.5 rounded-full ${data?.dodoConfigured ? "bg-emerald-400" : "bg-amber-400"}`}
            />
            Dodo API: {data?.dodoConfigured ? "Configured" : "Not configured"}
          </div>
        </div>

        <div className="saas-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Minutes Billed</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/20 bg-sky-500/10 text-sky-400">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-sky-300 tabular-nums">
            {data?.totals.minutes ?? 0} min
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {data?.totals.callsBilled ?? 0} completed calls
          </div>
        </div>

        <div className="saas-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Usage Amount</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <CreditCard className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-emerald-400 tabular-nums">
            ₹{data?.totals.amountInr ?? 0}
          </div>
          <div className="mt-1.5 truncate font-mono text-[11px] text-slate-500">
            Customer: {data?.dodoCustomerId || "Pending checkout"}
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="saas-card overflow-hidden rounded-2xl">
        <div className="border-b border-white/[0.06] px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">Usage Event Ledger</h2>
          <p className="text-xs text-slate-500">Latest 50 metered call records</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3">Call / Lead</th>
                <th className="px-5 py-3">Direction</th>
                <th className="px-5 py-3">Duration</th>
                <th className="px-5 py-3">Minutes</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3 text-right">Dodo Sync</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {(data?.records ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">
                    No metered usage events yet. Complete a live call to see usage recorded here.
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
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-emerald-300 tabular-nums">
                      ₹{r.amountInr}
                    </td>
                    <td className="px-5 py-3.5 text-right text-xs">
                      {r.reportedToDodo ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> Synced
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                          Pending
                        </span>
                      )}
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
