"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  KeyRound,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Webhook,
} from "lucide-react";

type TabKey = "general" | "keys" | "meta" | "webhooks";

interface WorkspaceState {
  name: string;
  accentColor: string;
  logoUrl: string | null;
  isDialingPaused: boolean;
  maxDailyCalls: number;
  maxCallDurationSec: number;
  ratePerMinuteInr: number;
  defaultAgentName: string;
  defaultLanguage: "hinglish" | "hindi" | "english";
  defaultVoiceId: string;
  ownerAlertEmail: string | null;
  ownerTelegramChatId: string | null;
  ownerWhatsAppNumber: string | null;
}

interface CredSummary {
  provider: string;
  slot: "primary" | "secondary";
  hasKey: boolean;
  baseUrl: string;
  model: string;
  isActive: boolean;
  lastHealthStatus: string | null;
  lastError: string | null;
}

interface WebhookLog {
  id: string;
  source: string;
  externalEventId: string | null;
  status: string;
  callbackLatencySec: number | null;
  errorMessage: string | null;
  createdAt: string;
}

const PROVIDERS = [
  { id: "openai", label: "OpenAI LLM", modelPlaceholder: "gpt-4o-mini" },
  { id: "sarvam", label: "Sarvam AI (STT / TTS / Fallback LLM)", modelPlaceholder: "sarvam-105b" },
  { id: "custom_llm", label: "Custom OpenAI-Compatible LLM", modelPlaceholder: "llama-3.3-70b" },
  { id: "whatsapp", label: "Meta WhatsApp Cloud API", modelPlaceholder: "" },
  { id: "resend", label: "Resend Email", modelPlaceholder: "" },
  { id: "telegram", label: "Telegram Bot Alerts", modelPlaceholder: "" },
] as const;

export function SettingsClient() {
  const [tab, setTab] = useState<TabKey>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [encryptionEnabled, setEncryptionEnabled] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [creds, setCreds] = useState<CredSummary[]>([]);
  const [keyDrafts, setKeyDrafts] = useState<Record<string, { apiKey: string; model: string; baseUrl: string }>>({});
  const [metaInfo, setMetaInfo] = useState({
    pageId: "",
    hasVerifyToken: false,
    hasAppSecret: false,
    hasPageAccessToken: false,
    webhookApiKey: "",
    autoDialEnabled: true,
  });
  const [metaDrafts, setMetaDrafts] = useState({
    verifyToken: "",
    appSecret: "",
    pageAccessToken: "",
  });
  const [webhooks, setWebhooks] = useState<WebhookLog[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/settings");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load settings");
      setEncryptionEnabled(Boolean(json.encryptionEnabled));
      setWebhookUrl(json.webhookUrl || "");
      setWorkspace(json.workspace);
      setCreds(json.credentials || []);
      setMetaInfo({
        pageId: json.meta?.pageId || "",
        hasVerifyToken: Boolean(json.meta?.hasVerifyToken),
        hasAppSecret: Boolean(json.meta?.hasAppSecret),
        hasPageAccessToken: Boolean(json.meta?.hasPageAccessToken),
        webhookApiKey: json.meta?.webhookApiKey || "",
        autoDialEnabled: json.meta?.autoDialEnabled ?? true,
      });
      setWebhooks(json.recentWebhooks || []);
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : "Load error", tone: "warn" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const copy = async (val: string, key: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  const getCred = (provider: string, slot: "primary" | "secondary") =>
    creds.find((c) => c.provider === provider && c.slot === slot);

  const saveAll = async (rotateWebhookKey = false) => {
    if (!workspace) return;
    setSaving(true);
    setNotice(null);

    const credentialUpdates = PROVIDERS.flatMap((p) =>
      (["primary", "secondary"] as const)
        .map((slot) => {
          const draft = keyDrafts[`${p.id}:${slot}`];
          if (!draft) return null;
          if (!draft.apiKey && !draft.model && !draft.baseUrl) return null;
          return {
            provider: p.id,
            slot,
            apiKey: draft.apiKey.trim() || undefined,
            model: draft.model.trim() || undefined,
            baseUrl: draft.baseUrl.trim() || undefined,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
    );

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: {
            name: workspace.name,
            accentColor: workspace.accentColor,
            logoUrl: workspace.logoUrl || "",
            isDialingPaused: workspace.isDialingPaused,
            maxDailyCalls: Number(workspace.maxDailyCalls),
            maxCallDurationSec: Number(workspace.maxCallDurationSec),
            ratePerMinuteInr: Number(workspace.ratePerMinuteInr),
            defaultAgentName: workspace.defaultAgentName,
            defaultLanguage: workspace.defaultLanguage,
            defaultVoiceId: workspace.defaultVoiceId,
            ownerAlertEmail: workspace.ownerAlertEmail || "",
            ownerTelegramChatId: workspace.ownerTelegramChatId || "",
            ownerWhatsAppNumber: workspace.ownerWhatsAppNumber || "",
          },
          credentials: credentialUpdates,
          meta: {
            pageId: metaInfo.pageId,
            verifyToken: metaDrafts.verifyToken.trim() || undefined,
            appSecret: metaDrafts.appSecret.trim() || undefined,
            pageAccessToken: metaDrafts.pageAccessToken.trim() || undefined,
            autoDialEnabled: metaInfo.autoDialEnabled,
            rotateWebhookKey,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed");

      setKeyDrafts({});
      setMetaDrafts({ verifyToken: "", appSecret: "", pageAccessToken: "" });
      setNotice({
        text: "Configuration saved! The single voice worker will pick up changes on the next call.",
        tone: "ok",
      });
      await load();
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : "Save failed", tone: "warn" });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !workspace) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
            Workspace Settings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Configure API keys, failover slots, Meta Lead Ads, branding, and kill switch once—shared across every project and ad.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveAll(false)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      {!encryptionEnabled && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong className="font-semibold">ENCRYPTION_KEY is not set.</strong> Set a 64-character hex{" "}
            <code className="font-mono">ENCRYPTION_KEY</code> in production before saving API keys or Meta tokens in PostgreSQL.
          </span>
        </div>
      )}

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.tone === "ok"
              ? "border-emerald-500/35 bg-emerald-950/40 text-emerald-200"
              : "border-rose-500/35 bg-rose-950/40 text-rose-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.06] pb-3">
        {[
          { id: "general", label: "Branding & Kill Switch", icon: Sliders },
          { id: "keys", label: "API Keys & Failover", icon: KeyRound },
          { id: "meta", label: "Meta Configuration", icon: Webhook },
          { id: "webhooks", label: "Webhook Logs", icon: ShieldCheck },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
              tab === t.id
                ? "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                : "border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: General / Branding / Kill Switch */}
      {tab === "general" && (
        <div className="space-y-5">
          <div className="saas-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <span
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border ${
                  workspace.isDialingPaused
                    ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
                    : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Global Dialing Kill Switch
                </h2>
                <p className="text-xs text-slate-400">
                  Instantly pauses outbound AI calling across all projects and Meta ad forms while still saving enquiries safely.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setWorkspace({ ...workspace, isDialingPaused: !workspace.isDialingPaused })
              }
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                workspace.isDialingPaused
                  ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  : "border border-rose-500/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
              }`}
            >
              {workspace.isDialingPaused ? "Resume All Calling" : "Pause All Calling"}
            </button>
          </div>

          <section className="saas-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-white">Branding &amp; Agent Defaults</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Inherited by every project unless overridden inside Projects → Agent Override.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Company / Agency Name"
                value={workspace.name}
                onChange={(v) => setWorkspace({ ...workspace, name: v })}
              />
              <Field
                label="Accent Theme Color (Hex)"
                value={workspace.accentColor}
                onChange={(v) => setWorkspace({ ...workspace, accentColor: v })}
              />
              <Field
                label="Default Agent Name"
                value={workspace.defaultAgentName}
                onChange={(v) => setWorkspace({ ...workspace, defaultAgentName: v })}
              />
              <label className="block">
                <span className="text-xs font-medium text-slate-300">Default Language</span>
                <select
                  value={workspace.defaultLanguage}
                  onChange={(e) =>
                    setWorkspace({
                      ...workspace,
                      defaultLanguage: e.target.value as WorkspaceState["defaultLanguage"],
                    })
                  }
                  className="saas-input mt-1.5"
                >
                  <option value="hinglish">Hinglish (Hindi + English)</option>
                  <option value="hindi">Hindi</option>
                  <option value="english">Indian English</option>
                </select>
              </label>
              <Field
                label="Default Voice ID (Sarvam bulbul:v3)"
                value={workspace.defaultVoiceId}
                onChange={(v) => setWorkspace({ ...workspace, defaultVoiceId: v })}
              />
              <Field
                label="Logo URL (Optional)"
                value={workspace.logoUrl ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, logoUrl: v })}
              />
              <Field
                label="Max Daily Calls"
                type="number"
                value={String(workspace.maxDailyCalls)}
                onChange={(v) =>
                  setWorkspace({ ...workspace, maxDailyCalls: Number(v || 200) })
                }
              />
              <Field
                label="Max Call Duration (seconds)"
                type="number"
                value={String(workspace.maxCallDurationSec)}
                onChange={(v) =>
                  setWorkspace({ ...workspace, maxCallDurationSec: Number(v || 180) })
                }
              />
              <Field
                label="Estimated Cost Rate (INR / min)"
                type="number"
                value={String(workspace.ratePerMinuteInr)}
                onChange={(v) =>
                  setWorkspace({ ...workspace, ratePerMinuteInr: Number(v || 4) })
                }
              />
              <Field
                label="Owner Alert Email (Resend)"
                value={workspace.ownerAlertEmail ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, ownerAlertEmail: v })}
              />
              <Field
                label="Owner Telegram Chat ID"
                value={workspace.ownerTelegramChatId ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, ownerTelegramChatId: v })}
              />
              <Field
                label="Owner WhatsApp Number (for wa.me links)"
                value={workspace.ownerWhatsAppNumber ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, ownerWhatsAppNumber: v })}
              />
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: API Keys & Failover */}
      {tab === "keys" && (
        <div className="space-y-4">
          {PROVIDERS.map((p) => (
            <div key={p.id} className="saas-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                <h2 className="text-sm font-semibold text-white">{p.label}</h2>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {p.id}
                </span>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {(["primary", "secondary"] as const).map((slot) => {
                  const existing = getCred(p.id, slot);
                  const draftKey = `${p.id}:${slot}`;
                  const draft = keyDrafts[draftKey] ?? { apiKey: "", model: "", baseUrl: "" };
                  return (
                    <div
                      key={slot}
                      className="rounded-xl border border-white/[0.07] bg-[#06090f]/70 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold capitalize text-slate-200">
                          {slot} Key
                        </span>
                        {existing?.hasKey ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            <ShieldCheck className="h-3 w-3" /> Configured
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                            Env fallback / unset
                          </span>
                        )}
                      </div>
                      <input
                        type="password"
                        value={draft.apiKey}
                        placeholder={
                          existing?.hasKey
                            ? "Leave blank to keep stored key"
                            : `Paste ${slot} API key`
                        }
                        onChange={(e) =>
                          setKeyDrafts({
                            ...keyDrafts,
                            [draftKey]: { ...draft, apiKey: e.target.value },
                          })
                        }
                        className="saas-input mt-2.5 font-mono text-xs"
                      />
                      {p.modelPlaceholder && (
                        <input
                          type="text"
                          value={draft.model}
                          placeholder={existing?.model || `Model (${p.modelPlaceholder})`}
                          onChange={(e) =>
                            setKeyDrafts({
                              ...keyDrafts,
                              [draftKey]: { ...draft, model: e.target.value },
                            })
                          }
                          className="saas-input mt-2 text-xs"
                        />
                      )}
                      {p.id === "custom_llm" && (
                        <input
                          type="text"
                          value={draft.baseUrl}
                          placeholder={existing?.baseUrl || "Base URL (e.g. https://api.groq.com/openai/v1)"}
                          onChange={(e) =>
                            setKeyDrafts({
                              ...keyDrafts,
                              [draftKey]: { ...draft, baseUrl: e.target.value },
                            })
                          }
                          className="saas-input mt-2 font-mono text-xs"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Meta Configuration */}
      {tab === "meta" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-950/30 via-[#0b1019] to-[#0b1019] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
                <Webhook className="h-4 w-4" />
                Meta Lead Ads Webhook Endpoint
              </div>
              <button
                type="button"
                onClick={() => void saveAll(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/20"
              >
                <RefreshCw className="h-3 w-3" /> Rotate API Key
              </button>
            </div>
            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <CopyBox
                label="Callback URL (paste into Meta App → Webhooks)"
                value={webhookUrl}
                copied={copied === "url"}
                onCopy={() => void copy(webhookUrl, "url")}
              />
              <CopyBox
                label="x-api-key / Google Ads google_key"
                value={metaInfo.webhookApiKey}
                copied={copied === "key"}
                onCopy={() => void copy(metaInfo.webhookApiKey, "key")}
              />
            </div>
          </div>

          <section className="saas-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-white">Meta Credentials (Encrypted)</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Add individual Meta Lead Form IDs under <strong>Projects → Ad Forms</strong> so each ad routes to its exact property and opening hook.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Meta Page ID"
                value={metaInfo.pageId}
                onChange={(v) => setMetaInfo({ ...metaInfo, pageId: v })}
              />
              <label className="flex items-center gap-3 self-end rounded-xl border border-white/[0.08] bg-[#06090f]/70 px-4 py-2.5 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={metaInfo.autoDialEnabled}
                  onChange={(e) =>
                    setMetaInfo({ ...metaInfo, autoDialEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-emerald-500"
                />
                Auto-dial new Meta leads within ~30s during IST hours
              </label>
              <SecretField
                label="Webhook Verify Token"
                configured={metaInfo.hasVerifyToken}
                value={metaDrafts.verifyToken}
                onChange={(v) => setMetaDrafts({ ...metaDrafts, verifyToken: v })}
              />
              <SecretField
                label="Meta App Secret (X-Hub-Signature-256)"
                configured={metaInfo.hasAppSecret}
                value={metaDrafts.appSecret}
                onChange={(v) => setMetaDrafts({ ...metaDrafts, appSecret: v })}
              />
              <div className="sm:col-span-2">
                <SecretField
                  label="Page / System User Access Token (Graph API leadgen fetch)"
                  configured={metaInfo.hasPageAccessToken}
                  value={metaDrafts.pageAccessToken}
                  onChange={(v) => setMetaDrafts({ ...metaDrafts, pageAccessToken: v })}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab 4: Webhook Event Logs */}
      {tab === "webhooks" && (
        <div className="saas-card overflow-hidden rounded-2xl">
          <div className="border-b border-white/[0.06] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-white">Recent Webhook Events</h2>
            <p className="text-xs text-slate-500">Latest 20 incoming Meta / Google Ads / website webhook events</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Latency</th>
                  <th className="px-5 py-3">Notes / Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {webhooks.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-400">
                      No webhook events received yet.
                    </td>
                  </tr>
                ) : (
                  webhooks.map((w) => (
                    <tr key={w.id}>
                      <td className="px-5 py-3 font-mono text-slate-200">{w.source}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-200">
                          {w.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-400 tabular-nums">
                        {w.callbackLatencySec !== null ? `${w.callbackLatencySec}s` : "—"}
                      </td>
                      <td className="px-5 py-3 text-slate-400">{w.errorMessage || "OK"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="saas-input mt-1.5"
      />
    </label>
  );
}

function SecretField({
  label,
  configured,
  value,
  onChange,
}: {
  label: string;
  configured: boolean;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
        {label}
        {configured && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            <ShieldCheck className="h-3 w-3" /> Saved
          </span>
        )}
      </span>
      <input
        type="password"
        value={value}
        placeholder={configured ? "Leave blank to keep stored secret" : "Paste value"}
        onChange={(e) => onChange(e.target.value)}
        className="saas-input mt-1.5 font-mono text-xs"
      />
    </label>
  );
}

function CopyBox({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div>
      <span className="font-medium text-slate-400">{label}</span>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#06090f]/90 px-3.5 py-2.5 font-mono text-slate-200">
        <span className="truncate">{value}</span>
        <button type="button" onClick={onCopy} className="ml-auto shrink-0 text-slate-400 hover:text-white">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
