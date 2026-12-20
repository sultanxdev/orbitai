"use client";

import { useEffect, useState } from "react";
import { Save, Webhook } from "lucide-react";

interface CompanyForm {
  companyName: string;
  projectName: string;
  location: string;
  priceRange: string;
  configurations: string;
  amenities: string;
  brochureUrl: string;
  mapsUrl: string;
  agentName: string;
  ownerAlertEmail: string;
  sipTrunkId: string;
  ratePerMinuteInr: number;
  webhookApiKey?: string;
}

const DEFAULT_FORM: CompanyForm = {
  companyName: "",
  projectName: "",
  location: "",
  priceRange: "",
  configurations: "",
  amenities: "",
  brochureUrl: "",
  mapsUrl: "",
  agentName: "Riya",
  ownerAlertEmail: "",
  sipTrunkId: "",
  ratePerMinuteInr: 4,
};

export function PropertySettingsClient() {
  const [form, setForm] = useState<CompanyForm>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/company");
        const json = await res.json();
        if (json.profile) setForm(json.profile);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await fetch("/api/company", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyName: form.companyName,
        projectName: form.projectName,
        location: form.location,
        priceRange: form.priceRange,
        configurations: form.configurations,
        amenities: form.amenities,
        brochureUrl: form.brochureUrl,
        mapsUrl: form.mapsUrl,
        agentName: form.agentName,
        ownerAlertEmail: form.ownerAlertEmail,
        sipTrunkId: form.sipTrunkId,
        ratePerMinuteInr: Number(form.ratePerMinuteInr),
      }),
    });
    const json = await res.json();
    setSaving(false);
    setNotice(res.ok ? "Saved! The voice agent uses these facts on the next call." : json.error || "Save failed.");
  };

  if (loading) return <p className="text-sm text-slate-400">Loading company settings...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Company & Building Data</h1>
        <p className="mt-1 text-sm text-slate-400">
          Your Hinglish voice agent answers buyer calls strictly using the facts configured here.
        </p>
      </div>

      {form.webhookApiKey && (
        <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
            <Webhook className="h-4 w-4" /> Meta Lead Ads Webhook Setup
          </div>
          <div className="mt-3 grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
            <div>
              <span className="text-slate-400">Webhook URL:</span>
              <div className="mt-1 rounded-lg bg-slate-950 px-3 py-2 font-mono">
                https://orbitai.sultanx.dev/api/webhooks/meta
              </div>
            </div>
            <div>
              <span className="text-slate-400">x-api-key Header:</span>
              <div className="mt-1 truncate rounded-lg bg-slate-950 px-3 py-2 font-mono">
                {form.webhookApiKey}
              </div>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      <form onSubmit={handleSave} className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-2">
        <Field label="Company Name" value={form.companyName} onChange={(v) => setForm({ ...form, companyName: v })} />
        <Field label="Project / Building Name" value={form.projectName} onChange={(v) => setForm({ ...form, projectName: v })} />
        <Field label="Location" value={form.location} onChange={(v) => setForm({ ...form, location: v })} />
        <Field label="Price Range" value={form.priceRange} onChange={(v) => setForm({ ...form, priceRange: v })} />
        <Field label="Configurations (BHK / Area)" value={form.configurations} onChange={(v) => setForm({ ...form, configurations: v })} />
        <Field label="AI Agent Name" value={form.agentName} onChange={(v) => setForm({ ...form, agentName: v })} />
        <div className="sm:col-span-2">
          <Field label="Amenities & Verified Highlights" value={form.amenities} onChange={(v) => setForm({ ...form, amenities: v })} />
        </div>
        <Field label="Brochure PDF URL" value={form.brochureUrl} onChange={(v) => setForm({ ...form, brochureUrl: v })} />
        <Field label="Google Maps URL" value={form.mapsUrl} onChange={(v) => setForm({ ...form, mapsUrl: v })} />
        <Field label="Hot Lead Alert Email (Resend)" value={form.ownerAlertEmail} onChange={(v) => setForm({ ...form, ownerAlertEmail: v })} required={false} />
        <Field label="LiveKit SIP Trunk ID (Optional)" value={form.sipTrunkId} onChange={(v) => setForm({ ...form, sipTrunkId: v })} required={false} />
        <Field
          label="Rate Per Minute (INR)"
          type="number"
          value={String(form.ratePerMinuteInr)}
          onChange={(v) => setForm({ ...form, ratePerMinuteInr: Number(v || 0) })}
        />

        <div className="flex items-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Property Data"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-400">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
      />
    </label>
  );
}
