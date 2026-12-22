"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CreditCard, ExternalLink, RefreshCw } from "lucide-react";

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

  if (loading) return <p className="text-sm text-slate-400">Loading usage billing...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dodo Payments Usage Billing</h1>
          <p className="mt-1 text-sm text-slate-400">
            Metered per-minute billing (rounded to 30-second pulses). Every completed call emits a Dodo usage event.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {unsyncedCount > 0 && (
            <button
              type="button"
              disabled={syncing}
              onClick={() => void retrySync()}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/30 px-4 py-2.5 text-sm font-medium text-amber-200 hover:bg-amber-900/40 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
              Sync {unsyncedCount} Pending
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void openCheckout()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {busy ? "Opening Dodo..." : "Activate Per-Minute Plan"}
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {checkoutSuccess && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
          Checkout completed! Your Dodo customer ID will link automatically once the verified webhook arrives.
        </div>
      )}

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.tone === "ok"
              ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-200"
              : "border-amber-500/40 bg-amber-950/40 text-amber-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="text-xs text-slate-400">Rate Per Minute</div>
          <div className="mt-2 text-2xl font-bold text-white">₹{data?.ratePerMinuteInr ?? 4} / min</div>
          <div className="mt-1 text-xs text-slate-500">
            Dodo API: {data?.dodoConfigured ? "Configured" : "Not configured"}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="text-xs text-slate-400">Total Minutes Billed</div>
          <div className="mt-2 text-2xl font-bold text-sky-400">{data?.totals.minutes ?? 0} min</div>
          <div className="mt-1 text-xs text-slate-500">{data?.totals.callsBilled ?? 0} completed calls</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/65 p-5">
          <div className="text-xs text-slate-400">Total Usage Amount</div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">₹{data?.totals.amountInr ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">
            Dodo Customer: {data?.dodoCustomerId || "Pending checkout"}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Call / Lead</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Minutes</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Dodo Sync</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {(data?.records ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No metered usage events yet. Complete a live call to see usage recorded here.
                </td>
              </tr>
            ) : (
              (data?.records ?? []).map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-medium text-white">{r.call.lead?.name || "Demo Caller"}</div>
                    <div className="font-mono text-slate-400">{r.call.roomName}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-300">{r.call.direction}</td>
                  <td className="px-4 py-3 font-mono text-xs text-white">{r.minutes} min</td>
                  <td className="px-4 py-3 font-mono text-xs text-emerald-300">₹{r.amountInr}</td>
                  <td className="px-4 py-3 text-xs">
                    {r.reportedToDodo ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Synced
                      </span>
                    ) : (
                      <span className="text-amber-300">Logged locally</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
