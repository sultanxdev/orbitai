"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Webhook,
} from "lucide-react";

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

const WEBHOOK_URL = "https://orbitai.sultanx.dev/api/webhooks/leads";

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
        text: "Saved! The voice agent uses these updated facts on the very next call.",
        tone: "ok",
      });
    } else {
      setNotice({ text: json.error || "Save failed.", tone: "warn" });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="h-32 animate-pulse rounded-2xl bg-white/[0.04]" />
        <div className="h-80 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
          Company &amp; Building Data
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Your Hinglish voice agent answers strictly from these verified facts—no redeploy required.
        </p>
      </div>

      {form.webhookApiKey && (
        <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-950/30 via-[#0b1019] to-[#0b1019] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-500/25 bg-sky-500/15">
                <Webhook className="h-4 w-4" />
              </span>
              Meta &amp; Google Ads Lead Webhook
            </div>
            <button
              type="button"
              disabled={rotating}
              onClick={() => void rotateKey()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/20 disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${rotating ? "animate-spin" : ""}`} />
              {rotating ? "Rotating..." : "Rotate Key"}
            </button>
          </div>

          <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <span className="font-medium text-slate-400">Endpoint URL</span>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#06090f]/90 px-3.5 py-2.5 font-mono text-slate-200">
                <span className="truncate">{WEBHOOK_URL}</span>
                <button
                  type="button"
                  onClick={() => void copyText(WEBHOOK_URL, "url")}
                  className="ml-auto shrink-0 text-slate-400 transition hover:text-white"
                  aria-label="Copy webhook URL"
                >
                  {copied === "url" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <span className="font-medium text-slate-400">x-api-key Header</span>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#06090f]/90 px-3.5 py-2.5 font-mono text-slate-200">
                <span className="truncate">{form.webhookApiKey}</span>
                <button
                  type="button"
                  onClick={() => void copyText(form.webhookApiKey ?? "", "key")}
                  className="ml-auto shrink-0 text-slate-400 transition hover:text-white"
                  aria-label="Copy webhook API key"
                >
                  {copied === "key" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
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
              ? "border-emerald-500/35 bg-emerald-950/40 text-emerald-200"
              : "border-amber-500/35 bg-amber-950/40 text-amber-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Section 1: Project Knowledge */}
        <section className="saas-card rounded-2xl p-6">
          <SectionHeader
            icon={Building2}
            title="Project & Pricing Facts"
            subtitle="Used verbatim by the Hinglish AI prompt to prevent hallucinated quotes."
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
          </div>
        </section>

        {/* Section 2: Telephony & Messaging */}
        <section className="saas-card rounded-2xl p-6">
          <SectionHeader
            icon={Phone}
            title="Telephony, Alerts & WhatsApp"
            subtitle="Optional integrations—missing tokens fail softly without breaking demo calls."
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field
              label="Hot Lead Alert Email (Resend)"
              value={form.ownerAlertEmail}
              onChange={(v) => setForm({ ...form, ownerAlertEmail: v })}
              required={false}
            />
            <Field
              label="LiveKit SIP Trunk ID (Optional)"
              value={form.sipTrunkId}
              onChange={(v) => setForm({ ...form, sipTrunkId: v })}
              required={false}
            />
            <Field
              label="WhatsApp Phone Number ID (Optional)"
              value={form.waPhoneId}
              onChange={(v) => setForm({ ...form, waPhoneId: v })}
              required={false}
            />
            <label className="block">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                WhatsApp Access Token (Optional)
                {form.hasWaToken && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <ShieldCheck className="h-3 w-3" /> Encrypted
                  </span>
                )}
              </span>
              <input
                type="password"
                placeholder={form.hasWaToken ? "Leave blank to keep existing token" : "Paste Meta WABA token"}
                value={waTokenInput}
                onChange={(e) => setWaTokenInput(e.target.value)}
                className="saas-input mt-1.5 font-mono text-xs"
              />
            </label>
          </div>
        </section>

        {/* Section 3: Billing Rate & Save Footer */}
        <section className="saas-card flex flex-wrap items-end justify-between gap-4 rounded-2xl p-6">
          <div className="w-full sm:w-64">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <CreditCard className="h-4 w-4 text-emerald-400" />
              Estimated Cost Rate
            </div>
            <Field
              label="Est. Cost Per Minute (INR)"
              type="number"
              value={String(form.ratePerMinuteInr)}
              onChange={(v) => setForm({ ...form, ratePerMinuteInr: Number(v || 0) })}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_-8px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving changes..." : "Save Property Data"}
          </button>
        </section>
      </form>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-white/[0.06] pb-4">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-emerald-400">
        <Icon className="h-4 w-4" />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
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
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`saas-input mt-1.5 ${type === "number" ? "font-mono tabular-nums" : ""}`}
      />
    </label>
  );
}
