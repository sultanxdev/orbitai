"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Flame,
  PhoneCall,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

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
    recordingUrl?: string | null;
  }>;
}

interface QueueCounts {
  pending: number;
  failed: number;
  completed: number;
}

const STATUS_OPTIONS = ["NEW", "QUALIFIED", "VISIT_BOOKED", "NOT_INTERESTED"] as const;

function csvCell(value: string | number | boolean | null | undefined): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function LeadsClient() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [heatFilter, setHeatFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [queueCounts, setQueueCounts] = useState<QueueCounts>({
    pending: 0,
    failed: 0,
    completed: 0,
  });
  const [processingQueue, setProcessingQueue] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const [selected, setSelected] = useState<LeadRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newLead, setNewLead] = useState({
    name: "",
    phone: "",
    bhk: "",
    budget: "",
    purpose: "self_use" as "self_use" | "investment" | "unknown",
    visitSlot: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [leadsRes, queueRes] = await Promise.all([
        fetch(`/api/leads?heat=${encodeURIComponent(heatFilter)}`),
        fetch("/api/calls/queue"),
      ]);
      const leadsJson = await leadsRes.json();
      setLeads(leadsJson.leads ?? []);
      if (queueRes.ok) {
        const queueJson = await queueRes.json();
        if (queueJson.counts) setQueueCounts(queueJson.counts);
      }
    } catch {
      setMessage({ text: "Failed to load leads.", tone: "warn" });
    } finally {
      setLoading(false);
    }
  }, [heatFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((l) =>
      [l.name, l.phone, l.bhk, l.budget, l.visitSlot, l.status]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [leads, query]);

  const triggerCall = async (leadId: string) => {
    setMessage(null);
    const res = await fetch("/api/call", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage({ text: json.reason || json.error || "Could not place call.", tone: "warn" });
      return;
    }
    setMessage({ text: `AI call dispatched to room ${json.roomName}.`, tone: "ok" });
  };

  const queueRetry = async (lead: LeadRow) => {
    setMessage(null);
    const res = await fetch("/api/calls/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: lead.id, reason: "MANUAL_RETRY" }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage({ text: json.error || "Could not queue call retry.", tone: "warn" });
      return;
    }
    const when = json.job?.scheduledFor
      ? new Date(json.job.scheduledFor).toLocaleString()
      : "next available slot";
    setMessage({
      text: json.deduplicated
        ? `${lead.name} is already queued (${when}).`
        : `Queued ${lead.name} for ${when}.`,
      tone: "ok",
    });
    void load();
  };

  const processQueue = async () => {
    setProcessingQueue(true);
    setMessage(null);
    const res = await fetch("/api/calls/queue/process", { method: "POST" });
    const json = await res.json();
    setProcessingQueue(false);
    if (!res.ok) {
      setMessage({ text: json.error || "Queue processing failed.", tone: "warn" });
      return;
    }
    if (json.skippedReason) {
      setMessage({ text: json.skippedReason, tone: "warn" });
      return;
    }
    setMessage({
      text: `Queue processed: ${json.dispatched} dispatched, ${json.rescheduled} rescheduled, ${json.cancelled} cancelled, ${json.failed} failed.`,
      tone: json.failed > 0 ? "warn" : "ok",
    });
    void load();
  };

  const updateStatus = async (leadId: string, status: string) => {
    setMessage(null);
    const res = await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage({ text: json.error || "Could not update lead status.", tone: "warn" });
      return;
    }
    setLeads((prev) =>
      prev
        .map((l) =>
          l.id === leadId
            ? { ...l, status: json.lead.status, score: json.lead.score, heat: json.lead.heat }
            : l
        )
        .sort((a, b) => b.score - a.score)
    );
  };

  const deleteLead = async (lead: LeadRow) => {
    if (!window.confirm(`Delete lead "${lead.name}" (${lead.phone})?`)) return;
    setMessage(null);
    const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setMessage({ text: json.error || "Could not delete lead.", tone: "warn" });
      return;
    }
    setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    setMessage({ text: `Deleted lead ${lead.name}.`, tone: "ok" });
  };

  const createLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setMessage(null);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newLead.name,
        phone: newLead.phone,
        bhk: newLead.bhk || undefined,
        budget: newLead.budget || undefined,
        purpose: newLead.purpose,
        visitSlot: newLead.visitSlot || undefined,
        source: "manual",
      }),
    });
    const json = await res.json();
    setCreating(false);
    if (!res.ok) {
      setMessage({ text: json.error || "Could not add lead.", tone: "warn" });
      return;
    }
    setNewLead({ name: "", phone: "", bhk: "", budget: "", purpose: "self_use", visitSlot: "" });
    setShowAdd(false);
    setMessage({ text: `Added lead ${json.lead.name} (${json.lead.heat} • ${json.lead.score}).`, tone: "ok" });
    void load();
  };

  const exportCsv = () => {
    const header = ["Name", "Phone", "Source", "Status", "Heat", "Score", "BHK", "Budget", "Purpose", "Visit Slot", "Brochure Sent", "Summary"];
    const rows = filteredLeads.map((l) => [
      csvCell(l.name),
      csvCell(l.phone),
      csvCell(l.source),
      csvCell(l.status),
      csvCell(l.heat),
      csvCell(l.score),
      csvCell(l.bhk),
      csvCell(l.budget),
      csvCell(l.purpose),
      csvCell(l.visitSlot),
      csvCell(l.brochureSent ? "Yes" : "No"),
      csvCell(l.calls[0]?.summary),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orbitai-leads-${heatFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Leads &amp; Call Summaries</h1>
          <p className="mt-1 text-sm text-slate-400">
            Ranked automatically by lead score so your team dials hot buyers first.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filteredLeads.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            message.tone === "ok"
              ? "border-emerald-500/40 bg-emerald-950/40 text-emerald-200"
              : "border-amber-500/40 bg-amber-950/40 text-amber-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {(queueCounts.pending > 0 || queueCounts.failed > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-500/30 bg-sky-950/20 px-4 py-3 text-xs text-sky-200">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-400" />
            <span>
              Call Queue: <strong>{queueCounts.pending}</strong> pending
              {queueCounts.failed > 0 && (
                <>
                  {" "}
                  • <strong className="text-amber-300">{queueCounts.failed}</strong> failed
                </>
              )}
              {" "}
              • {queueCounts.completed} completed
            </span>
          </div>
          <button
            type="button"
            disabled={processingQueue || queueCounts.pending === 0}
            onClick={() => void processQueue()}
            className="rounded-lg border border-sky-500/40 bg-sky-900/40 px-3 py-1.5 font-semibold text-sky-100 hover:bg-sky-800/50 disabled:opacity-50"
          >
            {processingQueue ? "Processing..." : "Process Due Calls"}
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, BHK..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">BHK / Budget</th>
              <th className="px-4 py-3">Visit Slot</th>
              <th className="px-4 py-3">Summary</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  Loading leads...
                </td>
              </tr>
            ) : filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No leads match this filter.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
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
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => void updateStatus(lead.id, e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 outline-none focus:border-emerald-500"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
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
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => void triggerCall(lead.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
                      >
                        <PhoneCall className="h-3 w-3 text-emerald-400" /> Call
                      </button>
                      {lead.status !== "NOT_INTERESTED" && (
                        <button
                          type="button"
                          onClick={() => void queueRetry(lead)}
                          title="Queue after-hours or retry call"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-sky-300 hover:bg-slate-800"
                        >
                          <Clock className="h-3 w-3" /> Queue
                        </button>
                      )}
                      {(lead.calls[0]?.transcript || lead.calls[0]?.recordingUrl) && (
                        <button
                          type="button"
                          onClick={() => setSelected(lead)}
                          className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                        >
                          {lead.calls[0]?.recordingUrl ? "Audio & Log" : "Transcript"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void deleteLead(lead)}
                        aria-label={`Delete ${lead.name}`}
                        className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={createLead}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Add Manual Lead</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              required
              placeholder="Buyer Name"
              value={newLead.name}
              onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
            <input
              required
              placeholder="Mobile (+9198XXXXXXXX)"
              value={newLead.phone}
              onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="BHK (e.g. 3 BHK)"
                value={newLead.bhk}
                onChange={(e) => setNewLead({ ...newLead, bhk: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
              <input
                placeholder="Budget (e.g. 1.2 Cr)"
                value={newLead.budget}
                onChange={(e) => setNewLead({ ...newLead, budget: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newLead.purpose}
                onChange={(e) =>
                  setNewLead({
                    ...newLead,
                    purpose: e.target.value as "self_use" | "investment" | "unknown",
                  })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              >
                <option value="self_use">Self Use</option>
                <option value="investment">Investment</option>
                <option value="unknown">Unknown</option>
              </select>
              <input
                placeholder="Visit Slot (optional)"
                value={newLead.visitSlot}
                onChange={(e) => setNewLead({ ...newLead, visitSlot: e.target.value })}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {creating ? "Adding..." : "Save Lead"}
            </button>
          </form>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-white">{selected.name} — Transcript</h2>
                <p className="text-xs text-slate-400">{selected.calls[0]?.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {selected.calls[0]?.recordingUrl && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                    <PlayCircle className="h-3.5 w-3.5" /> Call Recording
                  </span>
                  <a
                    href={selected.calls[0].recordingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-400 hover:underline"
                  >
                    Open Audio
                  </a>
                </div>
                <audio controls src={selected.calls[0].recordingUrl} className="w-full" />
              </div>
            )}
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
