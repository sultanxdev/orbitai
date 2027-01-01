"use client";

import { useCallback, useEffect, useState } from "react";
import { Inbox, Mail, Phone, RefreshCw } from "lucide-react";

interface AccessReq {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  city: string | null;
  monthlyLeadVolume: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
}

export function RequestsClient() {
  const [requests, setRequests] = useState<AccessReq[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/access-requests");
      const json = await res.json();
      setRequests(json.requests || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/access-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
            Access Requests
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Inquiries submitted via your public portfolio <code className="font-mono">/request-access</code> form (delivered via Telegram + Resend).
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="saas-card overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">
            Inbox ({requests.length})
          </h2>
          <Inbox className="h-4 w-4 text-slate-500" />
        </div>

        {requests.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-400">
            No access requests yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="max-w-2xl space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{r.name}</span>
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-slate-300">
                      {r.companyName}
                    </span>
                    {r.city && <span className="text-xs text-slate-500">{r.city}</span>}
                  </div>
                  <div className="font-mono text-xs text-slate-400">
                    {r.phone} · {r.email}{" "}
                    {r.monthlyLeadVolume ? `· ${r.monthlyLeadVolume}` : ""}
                  </div>
                  {r.notes && (
                    <p className="pt-1 text-xs leading-relaxed text-slate-300">{r.notes}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${r.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
                  >
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    Call
                  </a>
                  <a
                    href={`mailto:${r.email}?subject=${encodeURIComponent(`OrbitAI demo for ${r.companyName}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
                  >
                    <Mail className="h-3.5 w-3.5 text-sky-400" />
                    Email
                  </a>
                  <select
                    value={r.status}
                    onChange={(e) => void updateStatus(r.id, e.target.value)}
                    className="rounded-lg border border-white/[0.1] bg-[#06090f] px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="QUALIFIED">QUALIFIED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
