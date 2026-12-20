"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Flame, PhoneCall, RefreshCw, X } from "lucide-react";

interface TranscriptEntry {
  role: string;
  text: string;
}

interface LeadRow {
  id: string;
  name: string;
  phone: string;
  source: string;
  bhk: string | null;
  budget: string | null;
  purpose: string | null;
  visitSlot: string | null;
  status: string;
  score: number;
  heat: string;
  brochureSent: boolean;
  calls: Array<{
    id: string;
    durationSec: number;
    summary: string | null;
    transcript: TranscriptEntry[] | null;
  }>;
}

export function LeadsClient() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [heatFilter, setHeatFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<LeadRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leads?heat=${encodeURIComponent(heatFilter)}`);
      const json = await res.json();
      setLeads(json.leads ?? []);
    } catch {
      setMessage("Failed to load leads.");
    } finally {
      setLoading(false);
    }
  }, [heatFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const triggerCall = async (leadId: string) => {
    setMessage(null);
    const res = await fetch("/api/call", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.reason || json.error || "Could not place call.");
      return;
    }
    setMessage(`AI call dispatched to room ${json.roomName}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Leads & Call Summaries</h1>
          <p className="mt-1 text-sm text-slate-400">
            Ranked automatically by lead score so your team dials hot buyers first.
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

      {message && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-sm text-amber-200">
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {["ALL", "HOT", "WARM", "COLD"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setHeatFilter(tab)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              heatFilter === tab
                ? "bg-white text-slate-950"
                : "bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">BHK / Budget</th>
              <th className="px-4 py-3">Visit Slot</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  Loading leads...
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No leads match this filter.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{lead.name}</div>
                    <div className="font-mono text-xs text-slate-400">{lead.phone}</div>
                    <div className="text-[11px] text-slate-500">{lead.source}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        lead.heat === "HOT"
                          ? "bg-rose-500/20 text-rose-300"
                          : lead.heat === "WARM"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {lead.heat === "HOT" && <Flame className="h-3 w-3" />}
                      {lead.heat} ({lead.score})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-200">
                    <div>{lead.bhk || "—"}</div>
                    <div className="text-slate-400">{lead.budget || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-200">
                    <div>{lead.visitSlot || "—"}</div>
                    {lead.brochureSent && (
                      <div className="mt-0.5 inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Brochure
                      </div>
                    )}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-xs text-slate-300">
                    {lead.calls[0]?.summary || "Not called yet"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void triggerCall(lead.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                      >
                        <PhoneCall className="h-3 w-3 text-emerald-400" /> Call
                      </button>
                      {lead.calls[0]?.transcript && (
                        <button
                          type="button"
                          onClick={() => setSelected(lead)}
                          className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                        >
                          Transcript
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white">{selected.name} — Transcript</h2>
                <p className="text-xs text-slate-400">
                  {selected.calls[0]?.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-sm">
              {(selected.calls[0]?.transcript ?? []).map((line, i) => (
                <div
                  key={i}
                  className={`rounded-lg px-3 py-2 ${
                    line.role === "assistant"
                      ? "bg-slate-800 text-slate-100"
                      : "bg-emerald-950/60 text-emerald-200"
                  }`}
                >
                  <span className="mr-2 text-xs font-bold uppercase text-slate-400">
                    {line.role === "assistant" ? "AI" : "Buyer"}:
                  </span>
                  {line.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
