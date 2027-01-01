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
import {
  getPresetMapForRole,
  type AiRole,
  type AiSlot,
} from "@/lib/ai/presets";

type TabKey = "general" | "keys" | "notifications" | "meta";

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
  id: string;
  role: AiRole;
  slot: AiSlot;
  provider: string;
  hasKey: boolean;
  baseUrl: string;
  model: string;
  extraConfigJson: Record<string, unknown> | null;
  lastHealthStatus: string | null;
  lastError: string | null;
}

interface WebhookLog {
  id: string;
  source: string;
  metaLeadgenId: string | null;
  metaFormId: string | null;
  status: string;
  callbackLatencySec: number | null;
  attempts: number;
  error: string | null;
  errorMessage: string | null;
}

interface SlotDraft {
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  cloudflareAccountId: string;
}

const ACCENT_SWATCHES = ["#F45B2A", "#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EC4899"];

const ROLE_GROUPS: Array<{
  role: AiRole;
  title: string;
  subtitle: string;
  slots: AiSlot[];
}> = [
  {
    role: "LLM_VOICE",
    title: "Voice LLM (OpenAI-Compatible Failover)",
    subtitle:
      "PRIMARY -> SECONDARY -> TERTIARY with reasoning/thinking explicitly disabled for live voice latency.",
    slots: ["PRIMARY", "SECONDARY", "TERTIARY"],
  },
  {
    role: "EMBEDDING",
    title: "Embedding LLM (Locked to 1024 dims)",
    subtitle:
      "Used by pgvector(1024). Fallback only occurs when both slots use the exact same provider + model.",
    slots: ["PRIMARY", "SECONDARY"],
  },
  {
    role: "RERANKER",
    title: "Reranker (Optional)",
    subtitle: "Reranks top-10 hybrid pgvector hits down to top-3 voice snippets (Voyage rerank-3-lite).",
    slots: ["PRIMARY"],
  },
  {
    role: "LLM_VISION",
    title: "Vision OCR LLM (Image-Heavy PDF Brochures)",
    subtitle: "Triggered automatically when PDF embedded text density per page is low.",
    slots: ["PRIMARY", "SECONDARY"],
  },
];

export function SettingsClient() {
  const [tab, setTab] = useState<TabKey>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [encryptionEnabled, setEncryptionEnabled] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [knowledgeDocCount, setKnowledgeDocCount] = useState(0);
  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [creds, setCreds] = useState<CredSummary[]>([]);
  const [drafts, setDrafts] = useState<Record<string, SlotDraft>>({});
  const [testResults, setTestResults] = useState<
    Record<string, { loading: boolean; ok?: boolean; text?: string }>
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
  const [recentWebhooks, setRecentWebhooks] = useState<WebhookLog[]>([]);
  const [testLeadDraft, setTestLeadDraft] = useState({
    name: "Test Buyer",
    phone: "+919811000999",
    metaFormId: "",
    triggerCall: false,
  });
  const [sendingTestLead, setSendingTestLead] = useState(false);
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
      setKnowledgeDocCount(Number(json.knowledgeDocCount || 0));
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

  useEffect(() => {
    if (workspace?.accentColor && /^#[0-9a-fA-F]{6}$/.test(workspace.accentColor)) {
      const shell = document.querySelector<HTMLElement>("[data-orbit-shell]");
      if (shell) shell.style.setProperty("--orbit-accent", workspace.accentColor);
      document.documentElement.style.setProperty("--orbit-accent", workspace.accentColor);
    }
  }, [workspace?.accentColor]);

  const getCred = (role: AiRole, slot: AiSlot) =>
    creds.find((c) => c.role === role && c.slot === slot);

  const getDraft = (role: AiRole, slot: AiSlot): SlotDraft => {
    const key = `${role}:${slot}`;
    if (drafts[key]) return drafts[key];
    const existing = getCred(role, slot);
    const presetMap = getPresetMapForRole(role);
    const defaultProvider = existing?.provider || Object.keys(presetMap)[0] || "openai_compatible";
    const preset = presetMap[defaultProvider];
    return {
      provider: defaultProvider,
      apiKey: "",
      baseUrl: existing?.baseUrl || preset?.baseUrl || "",
      model: existing?.model || preset?.defaultModel || "",
      cloudflareAccountId:
        typeof existing?.extraConfigJson?.cloudflareAccountId === "string"
          ? existing.extraConfigJson.cloudflareAccountId
          : "",
    };
  };

  const setDraft = (role: AiRole, slot: AiSlot, patch: Partial<SlotDraft>) => {
    const key = `${role}:${slot}`;
    const current = getDraft(role, slot);
    setDrafts((prev) => ({ ...prev, [key]: { ...current, ...patch } }));
  };

  const existingEmbed = getCred("EMBEDDING", "PRIMARY");
  const embedDraft = drafts["EMBEDDING:PRIMARY"];
  const embeddingModelChanged = Boolean(
    knowledgeDocCount > 0 &&
      existingEmbed &&
      embedDraft &&
      (embedDraft.provider !== existingEmbed.provider ||
        embedDraft.model !== existingEmbed.model)
  );

  const testSlot = async (role: AiRole, slot: AiSlot) => {
    const key = `${role}:${slot}`;
    const draft = getDraft(role, slot);
    setTestResults((prev) => ({ ...prev, [key]: { loading: true } }));

    try {
      const res = await fetch("/api/settings/credentials/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          slot,
          provider: draft.provider,
          apiKey: draft.apiKey.trim() || undefined,
          baseUrl: draft.baseUrl.trim() || undefined,
          model: draft.model.trim() || undefined,
          extraConfigJson: draft.cloudflareAccountId.trim()
            ? { cloudflareAccountId: draft.cloudflareAccountId.trim() }
            : undefined,
        }),
      });
      const json = await res.json();
      setTestResults((prev) => ({
        ...prev,
        [key]: {
          loading: false,
          ok: Boolean(json.ok),
          text: json.ok
            ? `OK · ${json.latencyMs ?? 0}ms${json.dimensions ? ` · ${json.dimensions} dims` : ""}`
            : `${json.error || "Failed"} (${json.latencyMs ?? 0}ms)`,
        },
      }));
      await load();
    } catch (err) {
      setTestResults((prev) => ({
        ...prev,
        [key]: {
          loading: false,
          ok: false,
          text: err instanceof Error ? err.message : "Test failed",
        },
      }));
    }
  };

  const saveAll = async (rotateWebhookKey = false) => {
    if (!workspace) return;
    setSaving(true);
    setNotice(null);

    const credentialUpdates = Object.entries(drafts).map(([key, d]) => {
      const [role, slot] = key.split(":") as [AiRole, AiSlot];
      return {
        role,
        slot,
        provider: d.provider,
        apiKey: d.apiKey.trim() || undefined,
        baseUrl: d.baseUrl.trim(),
        model: d.model.trim(),
        extraConfigJson: d.cloudflareAccountId.trim()
          ? { cloudflareAccountId: d.cloudflareAccountId.trim() }
          : undefined,
      };
    });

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

      setDrafts({});
      setMetaDrafts({ verifyToken: "", appSecret: "", pageAccessToken: "" });
      setNotice({
        text: `Saved (config v${json.configVersion ?? "?"})! Unified AI credentials updated.`,
        tone: "ok",
      });
      await load();
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : "Save failed", tone: "warn" });
    } finally {
      setSaving(false);
    }
  };

  const replayWebhook = async (eventId: string) => {
    const res = await fetch("/api/webhooks/replay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
    if (res.ok) {
      setNotice({ text: "Webhook event re-queued as PENDING.", tone: "ok" });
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
      setNotice({ text: err instanceof Error ? err.message : "Test lead failed", tone: "warn" });
    } finally {
      setSendingTestLead(false);
    }
  };

  const copy = async (val: string, key: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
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
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">Settings</h1>
            <span className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400">
              v{workspace.configVersion ?? 1}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Unified Voice LLM, Vision OCR, 1024-dim Embeddings, Reranker, and Meta Ads configuration.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void saveAll(false)}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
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
            <strong>ENCRYPTION_KEY is not set.</strong> Production refuses to save encrypted secrets without a 64-character hex <code className="font-mono">ENCRYPTION_KEY</code>.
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
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
              tab === t.id
                ? "accent-border accent-bg-soft accent-text"
                : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white"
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
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-emerald-300">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">Global Dialing Kill Switch</h2>
                <p className="text-xs text-slate-400">
                  Pauses outbound SIP dispatch across all projects while continuing to ingest leads.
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
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-rose-500/35 bg-rose-500/15 text-rose-200"
              }`}
            >
              {workspace.isDialingPaused ? "Resume Calling" : "Pause All Calling"}
            </button>
          </div>

          <section className="saas-card rounded-2xl p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Workspace Name" value={workspace.name} onChange={(v) => setWorkspace({ ...workspace, name: v })} />
              <div>
                <span className="text-xs font-medium text-slate-300">Accent Color</span>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={workspace.accentColor}
                    onChange={(e) => setWorkspace({ ...workspace, accentColor: e.target.value })}
                    className="saas-input font-mono text-xs"
                  />
                  <div className="flex gap-1.5">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setWorkspace({ ...workspace, accentColor: hex })}
                        className="h-6 w-6 rounded-full border border-white/25"
                        style={{ backgroundColor: hex }}
                        aria-label={`Color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <Field label="Default Agent Name" value={workspace.defaultAgentName} onChange={(v) => setWorkspace({ ...workspace, defaultAgentName: v })} />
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
                  <option value="hinglish">Hinglish</option>
                  <option value="hindi">Hindi</option>
                  <option value="english">Indian English</option>
                </select>
              </label>
              <Field label="Max Daily Calls" type="number" value={String(workspace.maxDailyCalls)} onChange={(v) => setWorkspace({ ...workspace, maxDailyCalls: Number(v || 200) })} />
              <Field label="Max Daily Minutes" type="number" value={String(workspace.maxDailyCallMinutes)} onChange={(v) => setWorkspace({ ...workspace, maxDailyCallMinutes: Number(v || 600) })} />
              <Field label="Max Concurrent Calls" type="number" value={String(workspace.maxConcurrentCalls)} onChange={(v) => setWorkspace({ ...workspace, maxConcurrentCalls: Number(v || 5) })} />
              <Field label="Cost Rate (INR / min)" type="number" value={String(workspace.ratePerMinuteInr)} onChange={(v) => setWorkspace({ ...workspace, ratePerMinuteInr: Number(v || 4) })} />
              <Field label="Admin Telegram Chat ID" value={workspace.ownerTelegramChatId ?? ""} onChange={(v) => setWorkspace({ ...workspace, ownerTelegramChatId: v })} />
              <Field label="Owner Alert Email" value={workspace.ownerAlertEmail ?? ""} onChange={(v) => setWorkspace({ ...workspace, ownerAlertEmail: v })} />
            </div>

            <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#06090f]/80 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Live Theme Preview
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {workspace.accentColor}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold"
                  style={{
                    borderColor: `${workspace.accentColor}55`,
                    backgroundColor: `${workspace.accentColor}20`,
                    color: workspace.accentColor,
                  }}
                >
                  {workspace.name || "OrbitAI"} · Active
                </span>
                <span
                  className="inline-flex items-center rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: workspace.accentColor || "#F45B2A" }}
                >
                  Primary Action
                </span>
                <input
                  readOnly
                  value="Focused input preview"
                  className="max-w-[200px] rounded-lg bg-[#0b1019] px-3 py-1.5 text-xs text-slate-200 outline-none"
                  style={{
                    border: `1px solid ${workspace.accentColor || "#F45B2A"}`,
                    boxShadow: `0 0 0 3px ${workspace.accentColor || "#F45B2A"}28`,
                  }}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Unified Role + Slot API Keys & Failover */}
      {tab === "keys" && (
        <div className="space-y-5">
          <div className="saas-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-xs">
            <div className="font-semibold text-white">Runtime Failover Order</div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="accent-border accent-bg-soft accent-text rounded-md border px-2 py-0.5 font-semibold">
                PRIMARY
              </span>
              <span className="text-slate-500">→</span>
              <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-sky-300">
                SECONDARY
              </span>
              <span className="text-slate-500">→</span>
              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
                TERTIARY
              </span>
              <span className="text-slate-500">→</span>
              <span className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-slate-400">
                .env fallback
              </span>
            </div>
          </div>

          {embeddingModelChanged && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-950/35 px-4 py-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Changing the embedding model requires re-indexing existing project documents ({knowledgeDocCount} found). Vector search will safely fall back to keyword search until you click <strong>Re-index Project</strong>.
              </span>
            </div>
          )}

          {ROLE_GROUPS.map((group) => {
            const presetMap = getPresetMapForRole(group.role);
            const presets = Object.values(presetMap);

            return (
              <section key={group.role} className="saas-card rounded-2xl p-6">
                <div className="border-b border-white/[0.06] pb-3">
                  <h2 className="text-sm font-semibold text-white">{group.title}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">{group.subtitle}</p>
                </div>

                <div className={`mt-4 grid gap-3 ${group.slots.length === 1 ? "max-w-md" : group.slots.length === 2 ? "md:grid-cols-2" : "lg:grid-cols-3"}`}>
                  {group.slots.map((slot) => {
                    const key = `${group.role}:${slot}`;
                    const existing = getCred(group.role, slot);
                    const draft = getDraft(group.role, slot);
                    const activePreset = presetMap[draft.provider];
                    const testState = testResults[key];

                    return (
                      <div key={slot} className="rounded-xl border border-white/[0.08] bg-[#06090f]/80 p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold text-slate-200">{slot}</span>
                          <HealthBadge status={existing?.lastHealthStatus} hasKey={Boolean(existing?.hasKey)} />
                        </div>

                        <label className="mt-2.5 block">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500">Provider</span>
                          <select
                            value={draft.provider}
                            onChange={(e) => {
                              const nextPreset = presetMap[e.target.value];
                              setDraft(group.role, slot, {
                                provider: e.target.value,
                                baseUrl: nextPreset?.baseUrl || "",
                                model: nextPreset?.defaultModel || "",
                              });
                            }}
                            className="saas-input mt-1 text-xs"
                          >
                            {presets.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="mt-2 block">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500">Model</span>
                          <input
                            list={`models-${key}`}
                            type="text"
                            value={draft.model}
                            onChange={(e) => setDraft(group.role, slot, { model: e.target.value })}
                            placeholder="Custom or preset model"
                            className="saas-input mt-1 font-mono text-xs"
                          />
                          <datalist id={`models-${key}`}>
                            {(activePreset?.recommendedModels ?? []).map((m) => (
                              <option key={m} value={m} />
                            ))}
                          </datalist>
                        </label>

                        <label className="mt-2 block">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500">Base URL</span>
                          <input
                            type="text"
                            value={draft.baseUrl}
                            onChange={(e) => setDraft(group.role, slot, { baseUrl: e.target.value })}
                            className="saas-input mt-1 font-mono text-[11px]"
                          />
                        </label>

                        {activePreset?.requiresAccountId && (
                          <label className="mt-2 block">
                            <span className="text-[10px] uppercase tracking-wider text-slate-500">Cloudflare Account ID</span>
                            <input
                              type="text"
                              value={draft.cloudflareAccountId}
                              onChange={(e) =>
                                setDraft(group.role, slot, { cloudflareAccountId: e.target.value })
                              }
                              className="saas-input mt-1 font-mono text-xs"
                            />
                          </label>
                        )}

                        <label className="mt-2 block">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500">API Key (write-only)</span>
                          <input
                            type="password"
                            value={draft.apiKey}
                            onChange={(e) => setDraft(group.role, slot, { apiKey: e.target.value })}
                            placeholder={existing?.hasKey ? "•••••••• (saved — blank keeps)" : "Paste API key"}
                            className="saas-input mt-1 font-mono text-xs"
                          />
                        </label>

                        <button
                          type="button"
                          disabled={Boolean(testState?.loading)}
                          onClick={() => void testSlot(group.role, slot)}
                          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/[0.07] disabled:opacity-60"
                        >
                          <Activity className="h-3 w-3" />
                          {testState?.loading ? "Testing..." : "Test Connection"}
                        </button>

                        {testState?.text && (
                          <p className={`mt-2 text-[11px] ${testState.ok ? "text-emerald-300" : "text-rose-300"}`}>
                            {testState.text}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Tab 3: Notifications (env/workspace defaults summary — zero WhatsApp) */}
      {tab === "notifications" && (
        <div className="saas-card space-y-4 rounded-2xl p-6 text-sm text-slate-300">
          <h2 className="text-base font-semibold text-white">Notification Routing</h2>
          <ul className="space-y-2 text-xs text-slate-400">
            <li><strong className="text-slate-200">Owner / Sales Rep Alerts:</strong> Telegram Bot API (primary) → Resend Email (fallback). Configure Chat ID &amp; Alert Email under <em>General &amp; Branding</em>.</li>
            <li><strong className="text-slate-200">Buyer Digital Property Kit Delivery:</strong> MSG91 DLT SMS → Fast2SMS DLT SMS → Resend Email → Manual Share Queue.</li>
            <li><strong className="text-slate-200">WhatsApp Business API:</strong> Permanently removed to eliminate suspension risk.</li>
          </ul>
        </div>
      )}

      {/* Tab 4: Meta Configuration */}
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200"
              >
                <RefreshCw className="h-3 w-3" /> Rotate API Key
              </button>
            </div>
            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <CopyBox label="Callback URL" value={webhookUrl} copied={copied === "url"} onCopy={() => void copy(webhookUrl, "url")} />
              <CopyBox label="x-api-key" value={metaInfo.webhookApiKey} copied={copied === "key"} onCopy={() => void copy(metaInfo.webhookApiKey, "key")} />
            </div>
          </div>

          <section className="saas-card grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
            <Field label="Meta Page ID" value={metaInfo.pageId} onChange={(v) => setMetaInfo({ ...metaInfo, pageId: v })} />
            <SecretField label="Verify Token" configured={metaInfo.hasVerifyToken} value={metaDrafts.verifyToken} onChange={(v) => setMetaDrafts({ ...metaDrafts, verifyToken: v })} />
            <SecretField label="App Secret" configured={metaInfo.hasAppSecret} value={metaDrafts.appSecret} onChange={(v) => setMetaDrafts({ ...metaDrafts, appSecret: v })} />
            <SecretField label="Page Access Token" configured={metaInfo.hasPageAccessToken} value={metaDrafts.pageAccessToken} onChange={(v) => setMetaDrafts({ ...metaDrafts, pageAccessToken: v })} />
          </section>

          <section className="saas-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-white">Send Test Lead Simulator</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input value={testLeadDraft.name} onChange={(e) => setTestLeadDraft({ ...testLeadDraft, name: e.target.value })} className="saas-input text-xs" />
              <input value={testLeadDraft.phone} onChange={(e) => setTestLeadDraft({ ...testLeadDraft, phone: e.target.value })} className="saas-input font-mono text-xs" />
              <input value={testLeadDraft.metaFormId} onChange={(e) => setTestLeadDraft({ ...testLeadDraft, metaFormId: e.target.value })} placeholder="Optional metaFormId" className="saas-input font-mono text-xs" />
            </div>
            <button
              type="button"
              disabled={sendingTestLead}
              onClick={() => void sendTestLead()}
              className="mt-3 rounded-xl bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950"
            >
              {sendingTestLead ? "Queueing..." : "Send Test Lead"}
            </button>
          </section>

          <section className="saas-card overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Latency</th>
                    <th className="px-4 py-3">Error</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {recentWebhooks.map((w) => (
                    <tr key={w.id}>
                      <td className="px-4 py-3 font-mono text-slate-200">{w.source}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{w.status}</td>
                      <td className="px-4 py-3 font-mono text-slate-400">{w.callbackLatencySec ?? "—"}s</td>
                      <td className="max-w-xs truncate px-4 py-3 text-slate-400">{w.error || w.errorMessage || "OK"}</td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => void replayWebhook(w.id)} className="rounded-lg border border-white/[0.1] px-2.5 py-1 text-[11px]">
                          Replay
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function HealthBadge({ status, hasKey }: { status?: string | null; hasKey: boolean }) {
  if (!hasKey) return <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">Unset</span>;
  if (status === "OK") return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300"><ShieldCheck className="h-3 w-3" /> OK</span>;
  if (status === "RATE_LIMITED") return <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">RATE_LIMITED</span>;
  if (status === "AUTH_ERROR") return <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">AUTH_ERROR</span>;
  if (status === "ERROR") return <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">ERROR</span>;
  return <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">Saved</span>;
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="saas-input mt-1.5" />
    </label>
  );
}

function SecretField({ label, configured, value, onChange }: { label: string; configured: boolean; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <input type="password" value={value} placeholder={configured ? "•••••••• (saved)" : "Paste secret"} onChange={(e) => onChange(e.target.value)} className="saas-input mt-1.5 font-mono text-xs" />
    </label>
  );
}

function CopyBox({ label, value, copied, onCopy }: { label: string; value: string; copied: boolean; onCopy: () => void }) {
  return (
    <div>
      <span className="text-slate-400">{label}</span>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#06090f]/90 px-3 py-2 font-mono text-slate-200">
        <span className="truncate">{value}</span>
        <button type="button" onClick={onCopy} className="ml-auto shrink-0 text-slate-400 hover:text-white">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
