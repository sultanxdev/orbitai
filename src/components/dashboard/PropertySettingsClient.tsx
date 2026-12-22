"use client";

import { useEffect, useState } from "react";
import { Check, Copy, RefreshCw, Save, ShieldCheck, Webhook } from "lucide-react";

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
  waPhoneId: string;
  hasWaToken?: boolean;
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
  waPhoneId: "",
  hasWaToken: false,
  ratePerMinuteInr: 4,
};

const WEBHOOK_URL = "https://orbitai.sultanx.dev/api/webhooks/meta";

export function PropertySettingsClient() {
  const [form, setForm] = useState<CompanyForm>(DEFAULT_FORM);
  const [waTokenInput, setWaTokenInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [copied, setCopied] = useState<"url" | "key" | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);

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

  const copyText = async (text: string, which: "url" | "key") => {
    await navigator.clipboard.writeText(text);
    setCopied(which);
    setTimeout(() => setCopied(null), 1600);
  };

  const rotateKey = async () => {
    if (!window.confirm("Rotate webhook API key? Existing Meta/form integrations must be updated.")) {
      return;
    }
    setRotating(true);
    setNotice(null);
    const res = await fetch("/api/company/rotate-key", { method: "POST" });
    const json = await res.json();
    setRotating(false);
    if (res.ok && json.webhookApiKey) {
      setForm((prev) => ({ ...prev, webhookApiKey: json.webhookApiKey }));
      setNotice({ text: "Webhook API key rotated.", tone: "ok" });
    } else {
      setNotice({ text: json.error || "Failed to rotate key.", tone: "warn" });
    }
  };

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
        waPhoneId: form.waPhoneId,
        waToken: waTokenInput.trim() || undefined,
        ratePerMinuteInr: Number(form.ratePerMinuteInr),
      }),
    });
    const json = await res.json();
    setSaving(false);
    if (res.ok) {
      if (json.profile) setForm(json.profile);
      setWaTokenInput("");
      setNotice({
        text: "Saved! The voice agent uses these facts on the next call.",
        tone: "ok",
      });
    } else {
      setNotice({ text: json.error || "Save failed.", tone: "warn" });
    }
  };

  if (loading) return <p className="text-sm text-slate-400">Loading company settings...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Company &amp; Building Data</h1>
        <p className="mt-1 text-sm text-slate-400">
          Your Hinglish voice agent answers buyer calls strictly using the facts configured here.
        </p>
      </div>

      {form.webhookApiKey && (
        <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
              <Webhook className="h-4 w-4" /> Meta Lead Ads Webhook Setup
            </div>
            <button
              type="button"
              disabled={rotating}
              onClick={() => void rotateKey()}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 px-2.5 py-1 text-xs font-medium text-sky-200 hover:bg-sky-900/40 disabled:opacity-60"
            >
              <RefreshCw className="h-3 w-3" /> {rotating ? "Rotating..." : "Rotate Key"}
            </button>
          </div>
          <div className="mt-3 grid gap-3 text-xs text-slate-300 sm:grid-cols-2">
            <div>
              <span className="text-slate-400">Webhook URL:</span>
              <div className="mt-1 flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 font-mono">
                <span className="truncate">{WEBHOOK_URL}</span>
                <button
                  type="button"
                  onClick={() => void copyText(WEBHOOK_URL, "url")}
                  className="ml-auto shrink-0 text-slate-400 hover:text-white"
                  aria-label="Copy webhook URL"
                >
                  {copied === "url" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <span className="text-slate-400">x-api-key Header:</span>
              <div className="mt-1 flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 font-mono">
                <span className="truncate">{form.webhookApiKey}</span>
                <button
                  type="button"
                  onClick={() => void copyText(form.webhookApiKey ?? "", "key")}
                  className="ml-auto shrink-0 text-slate-400 hover:text-white"
                  aria-label="Copy webhook API key"
                >
                  {copied === "key" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>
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

      <form
        onSubmit={handleSave}
        className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 sm:grid-cols-2"
      >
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
        <Field label="WhatsApp Phone Number ID (Optional)" value={form.waPhoneId} onChange={(v) => setForm({ ...form, waPhoneId: v })} required={false} />
        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
            WhatsApp Access Token (Optional)
            {form.hasWaToken && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3 w-3" /> Configured
              </span>
            )}
          </span>
          <input
            type="password"
            placeholder={form.hasWaToken ? "Leave blank to keep existing token" : "Paste Meta WABA token"}
            value={waTokenInput}
            onChange={(e) => setWaTokenInput(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
          />
        </label>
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
