"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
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

type TabKey = "general" | "keys" | "notifications" | "meta";
type SlotKey = "primary" | "secondary" | "tertiary";

interface WorkspaceState {
  name: string;
  configVersion?: number;
  accentColor: string;
  logoUrl: string | null;
  isDialingPaused: boolean;
  maxDailyCalls: number;
  maxDailyCallMinutes: number;
  maxConcurrentCalls: number;
  maxCallDurationSec: number;
  ratePerMinuteInr: number;
  defaultAgentName: string;
  defaultLanguage: "hinglish" | "hindi" | "english";
  defaultVoiceId: string;
  ownerAlertEmail: string | null;
  ownerTelegramChatId: string | null;
}

interface CredSummary {
  provider: string;
  slot: SlotKey;
  hasKey: boolean;
  baseUrl: string;
  model: string;
  extraConfigJson: Record<string, unknown> | null;
  isActive: boolean;
  lastHealthStatus: string | null;
  lastError: string | null;
  lastCheckedAt: string | null;
}

interface WebhookLog {
  id: string;
  source: string;
  metaLeadgenId: string | null;
  metaFormId: string | null;
  externalEventId: string | null;
  status: string;
  callbackLatencySec: number | null;
  attempts: number;
  error: string | null;
  errorMessage: string | null;
  createdAt: string;
}

const ACCENT_SWATCHES = ["#F45B2A", "#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EC4899"];

const LLM_AND_VOICE_PROVIDERS = [
  {
    id: "google_ai",
    label: "Google AI Studio (OpenAI-Compat)",
    defaultBaseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    modelPlaceholder: "gemini-3.5-flash-lite / gemma-4-26b-a4b-it",
    showBaseUrl: true,
  },
  {
    id: "openrouter",
    label: "OpenRouter (Free Tier Ready)",
    defaultBaseUrl: "https://openrouter.ai/api/v1",
    modelPlaceholder: "google/gemma-4-26b-a4b-it:free",
    showBaseUrl: true,
  },
  {
    id: "groq",
    label: "Groq Cloud",
    defaultBaseUrl: "https://api.groq.com/openai/v1",
    modelPlaceholder: "qwen/qwen3.8-27b",
    showBaseUrl: true,
  },
  {
    id: "sarvam",
    label: "Sarvam AI (STT / TTS / Fallback LLM)",
    defaultBaseUrl: "https://api.sarvam.ai/v1",
    modelPlaceholder: "sarvam-105b",
    showBaseUrl: false,
  },
  {
    id: "openai",
    label: "OpenAI",
    defaultBaseUrl: "https://api.openai.com/v1",
    modelPlaceholder: "gpt-4o-mini",
    showBaseUrl: false,
  },
  {
    id: "custom_llm",
    label: "Custom OpenAI-Compatible LLM",
    defaultBaseUrl: "",
    modelPlaceholder: "model-name",
    showBaseUrl: true,
  },
] as const;

const NOTIFICATION_PROVIDERS = [
  {
    id: "telegram",
    label: "Telegram Bot Alerts (Primary Owner Alert)",
    hint: "Free & instant alerts for HOT leads, failover events, and unmapped Meta forms.",
    extraFieldLabel: "Target Chat ID (optional override)",
    extraFieldKey: "chatId",
  },
  {
    id: "msg91",
    label: "MSG91 DLT Transactional SMS (Buyer Delivery)",
    hint: "Wired in Phase 4 to send Digital Property Kit links safely (replaces WhatsApp).",
    extraFieldLabel: "DLT Template ID / Sender ID",
    extraFieldKey: "dltTemplateId",
  },
  {
    id: "fast2sms",
    label: "Fast2SMS DLT SMS (Fallback SMS)",
    hint: "Secondary DLT SMS gateway if MSG91 fails.",
    extraFieldLabel: "DLT Sender ID",
    extraFieldKey: "senderId",
  },
  {
    id: "resend",
    label: "Resend Email (Fallback Alerts & Buyer Kit Email)",
    hint: "Fallback for owner HOT lead alerts, access requests, and Digital Property Kit delivery.",
    extraFieldLabel: "From Email (optional)",
    extraFieldKey: "fromEmail",
  },
] as const;

const SLOTS: SlotKey[] = ["primary", "secondary", "tertiary"];

export function SettingsClient() {
  const [tab, setTab] = useState<TabKey>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [encryptionEnabled, setEncryptionEnabled] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [creds, setCreds] = useState<CredSummary[]>([]);
  const [keyDrafts, setKeyDrafts] = useState<
    Record<string, { apiKey: string; model: string; baseUrl: string; extraValue: string }>
  >({});
  const [testResults, setTestResults] = useState<
    Record<string, { loading: boolean; ok?: boolean; message?: string }>
  >({});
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
  const [copied, setCopied] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; tone: "ok" | "warn" } | null>(null);
  const [recentWebhooks, setRecentWebhooks] = useState<WebhookLog[]>([]);
  const [testLeadDraft, setTestLeadDraft] = useState({
    name: "Test Buyer",
    phone: "+919811000999",
    metaFormId: "",
    triggerCall: false,
  });
  const [sendingTestLead, setSendingTestLead] = useState(false);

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
      setRecentWebhooks(json.recentWebhooks || []);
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

  const getCred = (provider: string, slot: SlotKey) =>
    creds.find((c) => c.provider === provider && c.slot === slot);

  const runTestConnection = async (
    provider: string,
    slot: SlotKey,
    defaultBaseUrl?: string,
    extraFieldKey?: string
  ) => {
    const draftKey = `${provider}:${slot}`;
    const draft = keyDrafts[draftKey];
    setTestResults((prev) => ({ ...prev, [draftKey]: { loading: true } }));

    try {
      const res = await fetch("/api/settings/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          slot,
          apiKey: draft?.apiKey?.trim() || undefined,
          baseUrl: draft?.baseUrl?.trim() || defaultBaseUrl || undefined,
          model: draft?.model?.trim() || undefined,
          extraConfig:
            extraFieldKey && draft?.extraValue?.trim()
              ? { [extraFieldKey]: draft.extraValue.trim() }
              : undefined,
        }),
      });
      const json = await res.json();
      setTestResults((prev) => ({
        ...prev,
        [draftKey]: { loading: false, ok: Boolean(json.ok), message: json.message },
      }));
      await load();
    } catch (err) {
      setTestResults((prev) => ({
        ...prev,
        [draftKey]: {
          loading: false,
          ok: false,
          message: err instanceof Error ? err.message : "Test failed",
        },
      }));
    }
  };

  const replayWebhook = async (eventId: string) => {
    const res = await fetch("/api/webhooks/replay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
    if (res.ok) {
      setNotice({ text: "Webhook event re-queued as PENDING for the worker.", tone: "ok" });
      await load();
    }
  };

  const sendTestLead = async () => {
    setSendingTestLead(true);
    setNotice(null);
    try {
      const res = await fetch("/api/webhooks/test-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testLeadDraft),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to send test lead");
      setNotice({ text: json.message || "Test lead queued.", tone: "ok" });
      await load();
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : "Test lead failed",
        tone: "warn",
      });
    } finally {
      setSendingTestLead(false);
    }
  };

  const saveAll = async (rotateWebhookKey = false) => {
    if (!workspace) return;
    setSaving(true);
    setNotice(null);

    const credentialUpdates: Array<Record<string, unknown>> = [];
    for (const p of LLM_AND_VOICE_PROVIDERS) {
      for (const slot of SLOTS) {
        const draft = keyDrafts[`${p.id}:${slot}`];
        if (!draft) continue;
        if (!draft.apiKey && !draft.model && !draft.baseUrl) continue;
        credentialUpdates.push({
          provider: p.id,
          slot,
          apiKey: draft.apiKey.trim() || undefined,
          model: draft.model.trim() || undefined,
          baseUrl: draft.baseUrl.trim() || p.defaultBaseUrl || undefined,
        });
      }
    }

    for (const p of NOTIFICATION_PROVIDERS) {
      const draft = keyDrafts[`${p.id}:primary`];
      if (!draft) continue;
      if (!draft.apiKey && !draft.extraValue) continue;
      credentialUpdates.push({
        provider: p.id,
        slot: "primary",
        apiKey: draft.apiKey.trim() || undefined,
        extraConfigJson: draft.extraValue.trim()
          ? { [p.extraFieldKey]: draft.extraValue.trim() }
          : undefined,
      });
    }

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
            maxDailyCallMinutes: Number(workspace.maxDailyCallMinutes),
            maxConcurrentCalls: Number(workspace.maxConcurrentCalls),
            maxCallDurationSec: Number(workspace.maxCallDurationSec),
            ratePerMinuteInr: Number(workspace.ratePerMinuteInr),
            defaultAgentName: workspace.defaultAgentName,
            defaultLanguage: workspace.defaultLanguage,
            defaultVoiceId: workspace.defaultVoiceId,
            ownerAlertEmail: workspace.ownerAlertEmail || "",
            ownerTelegramChatId: workspace.ownerTelegramChatId || "",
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
        text: `Saved (config v${json.configVersion ?? "?"})! Redis/version cache bumped for the LiveKit worker.`,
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
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
              Settings
            </h1>
            <span className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400">
              v{workspace.configVersion ?? 1}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Centralized workspace config, OpenAI-compatible 3-slot LLM failover, notifications, and Meta setup.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveAll(false)}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:brightness-110 disabled:opacity-60"
          style={{ backgroundColor: workspace.accentColor || "#F45B2A" }}
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {!encryptionEnabled && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong className="font-semibold">ENCRYPTION_KEY is not set.</strong> Production refuses to save encrypted secrets without a 64-character hex <code className="font-mono">ENCRYPTION_KEY</code>.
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

      {/* 4 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.06] pb-3">
        {[
          { id: "general", label: "General & Branding", icon: Sliders },
          { id: "keys", label: "API Keys & Failover", icon: KeyRound },
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "meta", label: "Meta Configuration", icon: Webhook },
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

      {/* Tab 1: General & Branding */}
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
                <h2 className="text-sm font-semibold text-white">Global Dialing Kill Switch</h2>
                <p className="text-xs text-slate-400">
                  Pauses outbound SIP dispatch across all projects while continuing to ingest and save incoming leads.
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
              {workspace.isDialingPaused ? "Resume Calling" : "Pause All Calling"}
            </button>
          </div>

          <section className="saas-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-white">Branding, Theme &amp; Defaults</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Workspace / Agency Name"
                value={workspace.name}
                onChange={(v) => setWorkspace({ ...workspace, name: v })}
              />
              <div>
                <span className="text-xs font-medium text-slate-300">Brand Accent Color</span>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={workspace.accentColor}
                    onChange={(e) => setWorkspace({ ...workspace, accentColor: e.target.value })}
                    className="saas-input font-mono text-xs"
                  />
                  <div className="flex shrink-0 gap-1.5">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setWorkspace({ ...workspace, accentColor: hex })}
                        aria-label={`Select accent ${hex}`}
                        className={`h-6 w-6 rounded-full border ${
                          workspace.accentColor.toLowerCase() === hex.toLowerCase()
                            ? "border-white ring-2 ring-white/40"
                            : "border-white/20"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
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
                label="Logo URL (optional)"
                value={workspace.logoUrl ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, logoUrl: v })}
              />
              <Field
                label="Max Daily Calls"
                type="number"
                value={String(workspace.maxDailyCalls)}
                onChange={(v) => setWorkspace({ ...workspace, maxDailyCalls: Number(v || 200) })}
              />
              <Field
                label="Max Daily Call Minutes"
                type="number"
                value={String(workspace.maxDailyCallMinutes)}
                onChange={(v) =>
                  setWorkspace({ ...workspace, maxDailyCallMinutes: Number(v || 600) })
                }
              />
              <Field
                label="Max Concurrent Calls"
                type="number"
                value={String(workspace.maxConcurrentCalls)}
                onChange={(v) =>
                  setWorkspace({ ...workspace, maxConcurrentCalls: Number(v || 5) })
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
                label="Owner Alert Email (Resend fallback)"
                value={workspace.ownerAlertEmail ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, ownerAlertEmail: v })}
              />
              <Field
                label="Admin Telegram Chat ID (primary alert)"
                value={workspace.ownerTelegramChatId ?? ""}
                onChange={(v) => setWorkspace({ ...workspace, ownerTelegramChatId: v })}
              />
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: API Keys & Failover (primary -> secondary -> tertiary) */}
      {tab === "keys" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-sky-500/20 bg-sky-950/20 px-4 py-3 text-xs text-sky-200">
            Voice calls automatically disable reasoning/thinking tokens (<code className="font-mono">reasoning_effort: &quot;none&quot;</code> + OpenRouter <code className="font-mono">reasoning.enabled: false</code>) and fail over <strong>primary → secondary → tertiary</strong> on HTTP 401/403/429/timeout.
          </div>

          {LLM_AND_VOICE_PROVIDERS.map((p) => (
            <div key={p.id} className="saas-card rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                <h2 className="text-sm font-semibold text-white">{p.label}</h2>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {p.id}
                </span>
              </div>

              <div className="mt-4 grid gap-3 lg:grid-cols-3">
                {SLOTS.map((slot) => {
                  const existing = getCred(p.id, slot);
                  const draftKey = `${p.id}:${slot}`;
                  const draft = keyDrafts[draftKey] ?? {
                    apiKey: "",
                    model: "",
                    baseUrl: "",
                    extraValue: "",
                  };
                  const testState = testResults[draftKey];

                  return (
                    <div
                      key={slot}
                      className="flex flex-col rounded-xl border border-white/[0.07] bg-[#06090f]/75 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold capitalize text-slate-200">
                          {slot}
                        </span>
                        <HealthBadge existing={existing} />
                      </div>

                      <input
                        type="password"
                        value={draft.apiKey}
                        placeholder={
                          existing?.hasKey
                            ? "•••••••• (saved — blank keeps)"
                            : `Paste ${slot} key`
                        }
                        onChange={(e) =>
                          setKeyDrafts({
                            ...keyDrafts,
                            [draftKey]: { ...draft, apiKey: e.target.value },
                          })
                        }
                        className="saas-input mt-2.5 font-mono text-xs"
                      />

                      <input
                        type="text"
                        value={draft.model}
                        placeholder={existing?.model || p.modelPlaceholder}
                        onChange={(e) =>
                          setKeyDrafts({
                            ...keyDrafts,
                            [draftKey]: { ...draft, model: e.target.value },
                          })
                        }
                        className="saas-input mt-2 text-xs"
                      />

                      {p.showBaseUrl && (
                        <input
                          type="text"
                          value={draft.baseUrl}
                          placeholder={existing?.baseUrl || p.defaultBaseUrl || "Base URL"}
                          onChange={(e) =>
                            setKeyDrafts({
                              ...keyDrafts,
                              [draftKey]: { ...draft, baseUrl: e.target.value },
                            })
                          }
                          className="saas-input mt-2 font-mono text-[11px]"
                        />
                      )}

                      <button
                        type="button"
                        disabled={Boolean(testState?.loading)}
                        onClick={() =>
                          void runTestConnection(p.id, slot, p.defaultBaseUrl)
                        }
                        className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:bg-white/[0.07] disabled:opacity-60"
                      >
                        <Activity className="h-3 w-3" />
                        {testState?.loading ? "Testing..." : "Test Connection"}
                      </button>

                      {testState?.message && (
                        <p
                          className={`mt-2 text-[11px] leading-snug ${
                            testState.ok ? "text-emerald-300" : "text-rose-300"
                          }`}
                        >
                          {testState.message}
                        </p>
                      )}
                      {!testState?.message && existing?.lastError && (
                        <p className="mt-2 truncate text-[11px] text-amber-300/90" title={existing.lastError}>
                          Last error: {existing.lastError}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Notifications (Telegram, MSG91/Fast2SMS DLT SMS, Resend — zero WhatsApp) */}
      {tab === "notifications" && (
        <div className="space-y-4">
          {NOTIFICATION_PROVIDERS.map((p) => {
            const existing = getCred(p.id, "primary");
            const draftKey = `${p.id}:primary`;
            const draft = keyDrafts[draftKey] ?? {
              apiKey: "",
              model: "",
              baseUrl: "",
              extraValue: "",
            };
            const testState = testResults[draftKey];
            const existingExtra =
              typeof existing?.extraConfigJson?.[p.extraFieldKey] === "string"
                ? (existing.extraConfigJson[p.extraFieldKey] as string)
                : "";

            return (
              <div key={p.id} className="saas-card rounded-2xl p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">{p.label}</h2>
                    <p className="mt-0.5 text-xs text-slate-400">{p.hint}</p>
                  </div>
                  <HealthBadge existing={existing} />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input
                    type="password"
                    value={draft.apiKey}
                    placeholder={
                      existing?.hasKey
                        ? "•••••••• (saved — blank keeps)"
                        : "Paste API key / bot token"
                    }
                    onChange={(e) =>
                      setKeyDrafts({
                        ...keyDrafts,
                        [draftKey]: { ...draft, apiKey: e.target.value },
                      })
                    }
                    className="saas-input font-mono text-xs"
                  />
                  <input
                    type="text"
                    value={draft.extraValue}
                    placeholder={existingExtra || p.extraFieldLabel}
                    onChange={(e) =>
                      setKeyDrafts({
                        ...keyDrafts,
                        [draftKey]: { ...draft, extraValue: e.target.value },
                      })
                    }
                    className="saas-input text-xs"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={Boolean(testState?.loading)}
                    onClick={() =>
                      void runTestConnection(p.id, "primary", undefined, p.extraFieldKey)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.07] disabled:opacity-60"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    {testState?.loading ? "Testing..." : "Test Connection"}
                  </button>
                  {testState?.message && (
                    <span className={`text-xs ${testState.ok ? "text-emerald-300" : "text-rose-300"}`}>
                      {testState.message}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 4: Meta Configuration */}
      {tab === "meta" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-950/30 via-[#0b1019] to-[#0b1019] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-300">
                <Webhook className="h-4 w-4" />
                Meta Lead Ads Webhook Endpoint (Thin Edge Queue)
              </div>
              <button
                type="button"
                onClick={() => void saveAll(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/20"
              >
                <RefreshCw className="h-3 w-3" /> Rotate API Key
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Cloudflare Edge verifies <code className="font-mono">X-Hub-Signature-256</code>, saves <code className="font-mono">WebhookEvent(PENDING)</code>, and returns <code className="font-mono">200 OK</code> immediately. The Node.js 22 worker processes it via <code className="font-mono">FOR UPDATE SKIP LOCKED</code>.
            </p>
            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <CopyBox
                label="Callback URL (dynamic NEXT_PUBLIC_APP_URL)"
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
            <div className="grid gap-4 sm:grid-cols-2">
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
                Auto-dial new Meta leads during IST hours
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
                  label="Page / System User Access Token"
                  configured={metaInfo.hasPageAccessToken}
                  value={metaDrafts.pageAccessToken}
                  onChange={(v) => setMetaDrafts({ ...metaDrafts, pageAccessToken: v })}
                />
              </div>
            </div>
          </section>

          {/* Send Test Lead Simulator */}
          <section className="saas-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-white">Send Test Lead Simulator</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Enqueues a synthetic <code className="font-mono">WebhookEvent(PENDING)</code> to verify project routing, unmapped form alerts, and worker processing end-to-end.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={testLeadDraft.name}
                onChange={(e) => setTestLeadDraft({ ...testLeadDraft, name: e.target.value })}
                placeholder="Buyer name"
                className="saas-input text-xs"
              />
              <input
                type="text"
                value={testLeadDraft.phone}
                onChange={(e) => setTestLeadDraft({ ...testLeadDraft, phone: e.target.value })}
                placeholder="+919811000999"
                className="saas-input font-mono text-xs"
              />
              <input
                type="text"
                value={testLeadDraft.metaFormId}
                onChange={(e) =>
                  setTestLeadDraft({ ...testLeadDraft, metaFormId: e.target.value })
                }
                placeholder="Optional metaFormId (blank = fallback)"
                className="saas-input font-mono text-xs"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={testLeadDraft.triggerCall}
                  onChange={(e) =>
                    setTestLeadDraft({ ...testLeadDraft, triggerCall: e.target.checked })
                  }
                />
                Trigger outbound SIP call (if SIP Trunk is configured)
              </label>
              <button
                type="button"
                disabled={sendingTestLead}
                onClick={() => void sendTestLead()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60"
              >
                {sendingTestLead ? "Queueing..." : "Send Test Lead"}
              </button>
            </div>
          </section>

          {/* Durable Webhook Event Log */}
          <section className="saas-card overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
              <div>
                <h2 className="text-sm font-semibold text-white">Webhook Event Log</h2>
                <p className="text-xs text-slate-500">Latest 20 durable events with callback latency &amp; replay</p>
              </div>
              <button
                type="button"
                onClick={() => void load()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-2.5 py-1 text-xs text-slate-300 hover:bg-white/[0.06]"
              >
                <RefreshCw className="h-3 w-3" /> Refresh
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Source / Leadgen</th>
                    <th className="px-4 py-3">Form ID</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Latency</th>
                    <th className="px-4 py-3">Attempts / Error</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {recentWebhooks.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                        No webhook events yet. Use &quot;Send Test Lead&quot; above to verify the pipeline.
                      </td>
                    </tr>
                  ) : (
                    recentWebhooks.map((w) => (
                      <tr key={w.id}>
                        <td className="px-4 py-3 font-mono text-slate-200">
                          <div>{w.source}</div>
                          {w.metaLeadgenId && (
                            <div className="text-[10px] text-slate-500">{w.metaLeadgenId}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-400">
                          {w.metaFormId || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-200">
                            {w.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-400 tabular-nums">
                          {w.callbackLatencySec !== null ? `${w.callbackLatencySec}s` : "—"}
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 text-slate-400" title={w.error || w.errorMessage || ""}>
                          <span className="mr-1 font-mono text-slate-500">#{w.attempts}</span>
                          {w.error || w.errorMessage || "OK"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void replayWebhook(w.id)}
                            className="rounded-lg border border-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/[0.08]"
                          >
                            Replay Webhook
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function HealthBadge({ existing }: { existing?: CredSummary }) {
  if (!existing?.hasKey) {
    return (
      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
        Unset / env
      </span>
    );
  }
  if (existing.lastHealthStatus === "ok") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
        <ShieldCheck className="h-3 w-3" /> Healthy
      </span>
    );
  }
  if (existing.lastHealthStatus === "error") {
    return (
      <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
        Error
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
      <ShieldCheck className="h-3 w-3" /> Saved
    </span>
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
