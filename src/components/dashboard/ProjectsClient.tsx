"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  CheckCircle2,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  Webhook,
} from "lucide-react";

interface KnowledgeDocItem {
  id: string;
  filename: string;
  mimeType: string;
  status: string;
  usedVisionOcr: boolean;
  extractedTextPreview: string | null;
  chunkCount: number;
  errorMessage: string | null;
}

interface AdFormItem {
  id: string;
  metaPageId: string;
  metaFormId: string;
  campaignName: string;
  openingHook: string | null;
  autoDialEnabled: boolean;
}

interface ProjectItem {
  id: string;
  name: string;
  slug: string;
  location: string;
  reraId: string | null;
  minPriceLakhs: number | null;
  maxPriceLakhs: number | null;
  priceDisplayText: string | null;
  bhkConfigs: string[];
  isActive: boolean;
  isDefaultFallback: boolean;
  languageOverride: string | null;
  voiceIdOverride: string | null;
  agentNameOverride: string | null;
  adForms: AdFormItem[];
  _count: { enquiries: number };
}

interface UnmappedForm {
  id: string;
  metaPageId: string;
  metaFormId: string;
  hitCount: number;
  lastSeenAt: string;
}

export function ProjectsClient() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [unmapped, setUnmapped] = useState<UnmappedForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewProject, setShowNewProject] = useState(false);
  const [formTargetProjectId, setFormTargetProjectId] = useState<string | null>(null);
  const [projectDraft, setProjectDraft] = useState({
    name: "",
    location: "",
    reraId: "",
    minPriceLakhs: "",
    maxPriceLakhs: "",
    priceDisplayText: "",
    bhkConfigs: "2 BHK, 3 BHK",
    amenities: "",
    languageOverride: "",
    isDefaultFallback: false,
  });
  const [adFormDraft, setAdFormDraft] = useState({
    metaPageId: "",
    metaFormId: "",
    campaignName: "",
    openingHook: "",
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [reindexingProjectId, setReindexingProjectId] = useState<string | null>(null);
  const [kbProjectId, setKbProjectId] = useState<string | null>(null);
  const [kbDocs, setKbDocs] = useState<KnowledgeDocItem[]>([]);
  const [kbStorageUrl, setKbStorageUrl] = useState("");
  const [kbFilename, setKbFilename] = useState("");
  const [previewEdits, setPreviewEdits] = useState<Record<string, string>>({});

  const loadKnowledgeDocs = useCallback(async (projectId: string) => {
    const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/knowledge`);
    if (!res.ok) return;
    const json = await res.json();
    setKbDocs(json.documents || []);
  }, []);

  const uploadKnowledgeFile = async (projectId: string, file: File) => {
    const buf = await file.arrayBuffer();
    const b64 = btoa(
      new Uint8Array(buf).reduce((acc, byte) => acc + String.fromCharCode(byte), "")
    );
    const dataUrl = `data:${file.type || "application/pdf"};base64,${b64}`;
    const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/knowledge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type || "application/pdf",
        storageUrl: dataUrl,
      }),
    });
    if (res.ok) {
      setNotice(`Uploaded "${file.name}" — worker will extract text preview shortly.`);
      await loadKnowledgeDocs(projectId);
    }
  };

  const submitKnowledgeUrl = async (projectId: string) => {
    if (!kbFilename.trim() || !kbStorageUrl.trim()) return;
    const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/knowledge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: kbFilename.trim(),
        mimeType: kbFilename.toLowerCase().endsWith(".md") ? "text/markdown" : "application/pdf",
        storageUrl: kbStorageUrl.trim(),
      }),
    });
    if (res.ok) {
      setKbFilename("");
      setKbStorageUrl("");
      setNotice("Knowledge document queued for extraction on the Node.js worker.");
      await loadKnowledgeDocs(projectId);
    }
  };

  const approveAndIndexDoc = async (projectId: string, doc: KnowledgeDocItem) => {
    const text = (previewEdits[doc.id] ?? doc.extractedTextPreview ?? "").trim();
    if (text.length < 10) return;
    const res = await fetch(
      `/api/projects/${encodeURIComponent(projectId)}/knowledge/${encodeURIComponent(doc.id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvedText: text, action: "approve_and_index" }),
      }
    );
    if (res.ok) {
      setNotice(`"${doc.filename}" approved and queued for chunking + pgvector indexing.`);
      await loadKnowledgeDocs(projectId);
    }
  };

  const deleteKnowledgeDoc = async (projectId: string, docId: string) => {
    await fetch(
      `/api/projects/${encodeURIComponent(projectId)}/knowledge/${encodeURIComponent(docId)}`,
      { method: "DELETE" }
    );
    await loadKnowledgeDocs(projectId);
  };

  const reindexProject = async (project: ProjectItem) => {
    setReindexingProjectId(project.id);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(project.id)}/knowledge/reindex`,
        { method: "POST" }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(json.error || `Could not queue re-index for "${project.name}".`);
        return;
      }
      setNotice(
        json.message ||
          `Re-index queued for "${project.name}" (${json.queuedForReindex ?? 0} document(s)).`
      );
      if (kbProjectId === project.id) await loadKnowledgeDocs(project.id);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Re-index request failed.");
    } finally {
      setReindexingProjectId(null);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      const json = await res.json();
      setProjects(json.projects || []);
      setUnmapped(json.unmappedForms || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: projectDraft.name,
        location: projectDraft.location,
        reraId: projectDraft.reraId || "",
        minPriceLakhs: projectDraft.minPriceLakhs ? Number(projectDraft.minPriceLakhs) : null,
        maxPriceLakhs: projectDraft.maxPriceLakhs ? Number(projectDraft.maxPriceLakhs) : null,
        priceDisplayText: projectDraft.priceDisplayText || "",
        bhkConfigs: projectDraft.bhkConfigs
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        amenities: projectDraft.amenities || "",
        languageOverride: projectDraft.languageOverride || "",
        isDefaultFallback: projectDraft.isDefaultFallback,
      }),
    });
    if (res.ok) {
      setShowNewProject(false);
      setProjectDraft({
        name: "",
        location: "",
        reraId: "",
        minPriceLakhs: "",
        maxPriceLakhs: "",
        priceDisplayText: "",
        bhkConfigs: "2 BHK, 3 BHK",
        amenities: "",
        languageOverride: "",
        isDefaultFallback: false,
      });
      setNotice("Project created.");
      await load();
    }
  };

  const addAdForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTargetProjectId) return;
    const res = await fetch("/api/ad-forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: formTargetProjectId,
        ...adFormDraft,
      }),
    });
    if (res.ok) {
      setFormTargetProjectId(null);
      setAdFormDraft({ metaPageId: "", metaFormId: "", campaignName: "", openingHook: "" });
      setNotice("Meta Ad Form mapped to project.");
      await load();
    }
  };

  const removeAdForm = async (id: string) => {
    await fetch(`/api/ad-forms?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  };

  const quickAssignUnmapped = (u: UnmappedForm) => {
    const target = projects[0];
    if (!target) return;
    setFormTargetProjectId(target.id);
    setAdFormDraft({
      metaPageId: u.metaPageId,
      metaFormId: u.metaFormId,
      campaignName: `Mapped Form ${u.metaFormId}`,
      openingHook: `Aapne abhi ${target.name} ke ad par enquiry ki thi.`,
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="h-44 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
            Projects &amp; Meta Ad Forms
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            One voice worker serves every project below. Map multiple Meta Lead Form IDs per property with custom opening hooks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewProject((v) => !v)}
          className="accent-bg inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-200">
          {notice}
        </div>
      )}

      {unmapped.length > 0 && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-950/30 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            Unmapped Meta Form IDs Detected ({unmapped.length})
          </div>
          <div className="mt-3 space-y-2">
            {unmapped.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/20 bg-[#06090f]/70 px-4 py-2.5 text-xs"
              >
                <div className="font-mono text-amber-100">
                  Form ID: {u.metaFormId} · Page: {u.metaPageId} · Hits: {u.hitCount}
                </div>
                <button
                  type="button"
                  onClick={() => quickAssignUnmapped(u)}
                  className="rounded-lg bg-amber-400 px-3 py-1 font-semibold text-slate-950 hover:bg-amber-300"
                >
                  Assign to Project
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showNewProject && (
        <form onSubmit={createProject} className="saas-card space-y-4 rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-white">Create Project</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              placeholder="Project name (e.g. Skyline Residency)"
              value={projectDraft.name}
              onChange={(e) => setProjectDraft({ ...projectDraft, name: e.target.value })}
              className="saas-input"
            />
            <input
              required
              placeholder="Location (e.g. Sohna Road, Gurgaon)"
              value={projectDraft.location}
              onChange={(e) => setProjectDraft({ ...projectDraft, location: e.target.value })}
              className="saas-input"
            />
            <input
              placeholder="Price Display Text (e.g. 2 BHK 92 Lakh+)"
              value={projectDraft.priceDisplayText}
              onChange={(e) =>
                setProjectDraft({ ...projectDraft, priceDisplayText: e.target.value })
              }
              className="saas-input"
            />
            <input
              placeholder="BHK Configs (comma separated)"
              value={projectDraft.bhkConfigs}
              onChange={(e) => setProjectDraft({ ...projectDraft, bhkConfigs: e.target.value })}
              className="saas-input"
            />
            <input
              type="number"
              placeholder="Min Price (Lakhs, e.g. 92)"
              value={projectDraft.minPriceLakhs}
              onChange={(e) =>
                setProjectDraft({ ...projectDraft, minPriceLakhs: e.target.value })
              }
              className="saas-input"
            />
            <input
              type="number"
              placeholder="Max Price (Lakhs, e.g. 145)"
              value={projectDraft.maxPriceLakhs}
              onChange={(e) =>
                setProjectDraft({ ...projectDraft, maxPriceLakhs: e.target.value })
              }
              className="saas-input"
            />
            <input
              placeholder="RERA ID (optional)"
              value={projectDraft.reraId}
              onChange={(e) => setProjectDraft({ ...projectDraft, reraId: e.target.value })}
              className="saas-input"
            />
            <select
              value={projectDraft.languageOverride}
              onChange={(e) =>
                setProjectDraft({ ...projectDraft, languageOverride: e.target.value })
              }
              className="saas-input"
            >
              <option value="">Use workspace default language</option>
              <option value="hinglish">Hinglish</option>
              <option value="hindi">Hindi</option>
              <option value="english">Indian English</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={projectDraft.isDefaultFallback}
              onChange={(e) =>
                setProjectDraft({ ...projectDraft, isDefaultFallback: e.target.checked })
              }
            />
            Set as Default Fallback Project (catches unmapped Meta Form IDs safely)
          </label>
          <button
            type="submit"
            className="accent-bg rounded-xl px-5 py-2 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Save Project
          </button>
        </form>
      )}

      {formTargetProjectId && (
        <form onSubmit={addAdForm} className="saas-card space-y-4 rounded-2xl border-sky-500/30 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-sky-300">Map Meta Lead Ad Form</h2>
            <button
              type="button"
              onClick={() => setFormTargetProjectId(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-300">Target Project</span>
              <select
                value={formTargetProjectId}
                onChange={(e) => setFormTargetProjectId(e.target.value)}
                className="saas-input mt-1.5"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.location}
                  </option>
                ))}
              </select>
            </label>
            <input
              required
              placeholder="Meta Page ID"
              value={adFormDraft.metaPageId}
              onChange={(e) => setAdFormDraft({ ...adFormDraft, metaPageId: e.target.value })}
              className="saas-input font-mono text-xs"
            />
            <input
              required
              placeholder="Meta Form ID"
              value={adFormDraft.metaFormId}
              onChange={(e) => setAdFormDraft({ ...adFormDraft, metaFormId: e.target.value })}
              className="saas-input font-mono text-xs"
            />
            <input
              required
              placeholder="Campaign Name (e.g. Diwali 2BHK Offer)"
              value={adFormDraft.campaignName}
              onChange={(e) => setAdFormDraft({ ...adFormDraft, campaignName: e.target.value })}
              className="saas-input sm:col-span-2"
            />
            <input
              placeholder="Custom Opening Hook (Hinglish intro for this ad)"
              value={adFormDraft.openingHook}
              onChange={(e) => setAdFormDraft({ ...adFormDraft, openingHook: e.target.value })}
              className="saas-input sm:col-span-2"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300"
          >
            Save Ad Form Mapping
          </button>
        </form>
      )}

      <div className="space-y-4">
        {projects.map((p) => (
          <div key={p.id} className="saas-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Building2 className="accent-text h-4 w-4" />
                  <h2 className="text-base font-semibold text-white">{p.name}</h2>
                  {p.isDefaultFallback && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      <Star className="h-3 w-3" /> Fallback
                    </span>
                  )}
                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    {p._count.enquiries} enquiries
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {p.location} · {p.priceDisplayText || "Price TBD"} ·{" "}
                  {p.bhkConfigs.join(", ")}
                  {p.languageOverride ? ` · Voice lang: ${p.languageOverride}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={reindexingProjectId === p.id}
                  onClick={() => void reindexProject(p)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.08] disabled:opacity-60"
                  title="Re-embed all approved documents for this project using the active 1024-dim embedding model"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${reindexingProjectId === p.id ? "animate-spin" : ""}`}
                  />
                  {reindexingProjectId === p.id ? "Re-indexing..." : "Re-index Project"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (kbProjectId === p.id) {
                      setKbProjectId(null);
                    } else {
                      setKbProjectId(p.id);
                      void loadKnowledgeDocs(p.id);
                    }
                  }}
                  className="accent-border accent-bg-soft accent-text inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:brightness-110"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Knowledge Base
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormTargetProjectId(p.id);
                    setAdFormDraft({ metaPageId: "", metaFormId: "", campaignName: "", openingHook: "" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 hover:bg-sky-500/20"
                >
                  <Webhook className="h-3.5 w-3.5" /> Add Ad Form
                </button>
              </div>
            </div>

            {kbProjectId === p.id && (
              <div className="mt-4 space-y-4 rounded-xl border border-emerald-500/20 bg-[#06090f]/80 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-emerald-300">
                      Project RAG Knowledge Base (pgvector + tsvector)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Upload PDF/MD/TXT brochures. Node worker extracts text (with Vision-OCR fallback) and pauses at EXTRACTED_PREVIEW for your approval before indexing.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
                    <Upload className="h-3.5 w-3.5" /> Upload PDF / MD / TXT
                    <input
                      type="file"
                      accept=".pdf,.md,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void uploadKnowledgeFile(p.id, file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
                  <input
                    type="text"
                    placeholder="Filename (e.g. brochure.pdf)"
                    value={kbFilename}
                    onChange={(e) => setKbFilename(e.target.value)}
                    className="saas-input text-xs"
                  />
                  <input
                    type="url"
                    placeholder="Or paste R2/S3 PDF URL (https://...)"
                    value={kbStorageUrl}
                    onChange={(e) => setKbStorageUrl(e.target.value)}
                    className="saas-input font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void submitKnowledgeUrl(p.id)}
                    className="rounded-xl border border-white/[0.12] bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
                  >
                    Add URL
                  </button>
                </div>

                <div className="space-y-3">
                  {kbDocs.length === 0 ? (
                    <p className="text-xs text-slate-500">No documents uploaded for this project yet.</p>
                  ) : (
                    kbDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="rounded-xl border border-white/[0.06] bg-[#0b1019] p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-white">{doc.filename}</span>
                            <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-slate-200">
                              {doc.status}
                            </span>
                            {doc.usedVisionOcr && (
                              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                                Vision-OCR
                              </span>
                            )}
                            {doc.status === "READY" && (
                              <span className="font-mono text-[10px] text-emerald-300">
                                {doc.chunkCount} chunks
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void deleteKnowledgeDoc(p.id, doc.id)}
                            className="text-slate-500 hover:text-rose-400"
                            aria-label="Delete knowledge document"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {doc.errorMessage && (
                          <p className="mt-2 text-[11px] text-rose-300">{doc.errorMessage}</p>
                        )}

                        {doc.status === "EXTRACTED_PREVIEW" && (
                          <div className="mt-3 space-y-2">
                            <textarea
                              rows={5}
                              value={previewEdits[doc.id] ?? doc.extractedTextPreview ?? ""}
                              onChange={(e) =>
                                setPreviewEdits({ ...previewEdits, [doc.id]: e.target.value })
                              }
                              className="saas-input font-mono text-[11px]"
                            />
                            <button
                              type="button"
                              onClick={() => void approveAndIndexDoc(p.id, doc)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Approve &amp; Index
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
              {p.adForms.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No Meta Ad Forms mapped yet. Click &quot;Add Ad Form&quot; to route ad leads directly to this project.
                </p>
              ) : (
                p.adForms.map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-[#06090f]/70 px-4 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-200">{f.campaignName}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        form_id: {f.metaFormId} · page: {f.metaPageId}
                      </div>
                      {f.openingHook && (
                        <div className="mt-0.5 text-[11px] text-emerald-300/80">
                          &ldquo;{f.openingHook}&rdquo;
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeAdForm(f.id)}
                      className="text-slate-500 hover:text-rose-400"
                      aria-label="Remove ad form mapping"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
