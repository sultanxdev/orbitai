"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarVisualizer,
  LiveKitRoom,
  RoomAudioRenderer,
  useDataChannel,
  useLocalParticipant,
  useRoomContext,
  useVoiceAssistant,
} from "@livekit/components-react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Flame,
  MapPin,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Sparkles,
} from "lucide-react";

interface DemoProject {
  companyName: string;
  projectName: string;
  location: string;
  priceRange: string;
  brochureUrl: string;
  mapsUrl: string;
}

interface ExtractedState {
  bhk?: string;
  budget?: string;
  purpose?: string;
  visitSlot?: string;
  status: string;
  score?: number;
  heat?: string;
  brochureStatus?: string;
}

function ActiveCallStage({
  project,
  expiresInSec,
  onDisconnect,
}: {
  project: DemoProject;
  expiresInSec: number;
  onDisconnect: () => void;
}) {
  const room = useRoomContext();
  const { state, audioTrack } = useVoiceAssistant();
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant();
  const [secondsLeft, setSecondsLeft] = useState(expiresInSec);
  const [leadState, setLeadState] = useState<ExtractedState>({ status: "LISTENING" });
  const [transcript, setTranscript] = useState<Array<{ role: string; text: string }>>([]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void room.disconnect();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [room]);

  useDataChannel("lead-events", (msg) => {
    try {
      const data = JSON.parse(new TextDecoder().decode(msg.payload));
      if (data.type === "lead_updated") {
        setLeadState((prev) => ({
          ...prev,
          bhk: data.bhk ?? prev.bhk,
          budget: data.budget ?? prev.budget,
          purpose: data.purpose ?? prev.purpose,
          visitSlot: data.visitSlot ?? prev.visitSlot,
          status: data.status ?? prev.status,
          score: data.score ?? prev.score,
          heat: data.heat ?? prev.heat,
        }));
      } else if (data.type === "brochure_triggered") {
        setLeadState((prev) => ({
          ...prev,
          brochureStatus: data.sent
            ? `Sent via ${data.channel || "SMS / Email"}`
            : data.skipped
              ? "Ready (manual queue)"
              : "Delivery failed",
        }));
      } else if (data.type === "transcript" && data.text) {
        setTranscript((prev) => [
          ...prev.slice(-19),
          { role: String(data.role || "assistant"), text: String(data.text) },
        ]);
      }
    } catch {
      // Ignore invalid packet
    }
  });

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const pct = Math.max(0, Math.min(100, (secondsLeft / Math.max(1, expiresInSec)) * 100));

  return (
    <div className="space-y-4">
      <RoomAudioRenderer />

      <div className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0b1019]/95 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              {state === "speaking"
                ? "AI Advisor Speaking"
                : state === "thinking"
                  ? "Thinking"
                  : state === "listening"
                    ? "Listening"
                    : "Connecting"}
            </span>
          </div>
          <span className="rounded-full border border-white/[0.08] bg-[#06090f] px-3 py-1 font-mono text-xs font-medium text-slate-300 tabular-nums">
            {mins}:{secs} left
          </span>
        </div>

        {/* Countdown progress rail */}
        <div className="h-0.5 w-full bg-white/[0.04]">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="p-5">
          <div className="flex h-24 items-center justify-center rounded-xl border border-white/[0.06] bg-[#06090f]/90 px-4">
            <BarVisualizer
              state={state}
              trackRef={audioTrack}
              barCount={9}
              className="h-14 w-full max-w-xs"
            />
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-white/[0.08]"
            >
              {isMicrophoneEnabled ? (
                <>
                  <Mic className="h-4 w-4 text-emerald-400" /> Mic On
                </>
              ) : (
                <>
                  <MicOff className="h-4 w-4 text-amber-400" /> Muted
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                void room.disconnect();
                onDisconnect();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              <PhoneOff className="h-4 w-4" /> End Call
            </button>
          </div>
        </div>
      </div>

      {/* Live Extraction Card */}
      <div className="saas-card rounded-2xl p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-amber-400" /> Live Lead Extraction
          </h3>
          <div className="flex items-center gap-2">
            {leadState.heat && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                  leadState.heat === "HOT"
                    ? "bg-rose-500/15 text-rose-300"
                    : leadState.heat === "WARM"
                      ? "bg-amber-500/15 text-amber-300"
                      : "bg-slate-700/60 text-slate-300"
                }`}
              >
                <Flame className="h-3 w-3" /> {leadState.heat} ({leadState.score}/100)
              </span>
            )}
            <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
              {leadState.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-sm sm:grid-cols-3">
          <InfoTile label="BHK" value={leadState.bhk} />
          <InfoTile label="Budget" value={leadState.budget} />
          <InfoTile label="Purpose" value={leadState.purpose} />
          <InfoTile label="Visit Slot" value={leadState.visitSlot} />
          <div className="col-span-2 rounded-xl border border-white/[0.06] bg-[#06090f]/80 p-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Digital Property Kit
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-emerald-300">
              {leadState.brochureStatus ? (
                <>
                  <CheckCircle2 className="h-4 w-4" /> {leadState.brochureStatus}
                </>
              ) : (
                <span className="text-slate-500">Waiting for AI trigger...</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-4 border-t border-white/[0.06] pt-3 text-xs">
          <a
            href={project.brochureUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sky-400 transition hover:text-sky-300"
          >
            <FileText className="h-3.5 w-3.5" /> Project Brochure
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <a
            href={project.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sky-400 transition hover:text-sky-300"
          >
            <MapPin className="h-3.5 w-3.5" /> Site Location Pin
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        </div>
      </div>

      {/* Live Transcript */}
      <div className="saas-card rounded-2xl p-5">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Live Hinglish Transcript
        </div>
        {transcript.length === 0 ? (
          <p className="text-xs leading-relaxed text-slate-500">
            Speak naturally once connected (e.g. &ldquo;3 BHK ka price kya hai, Saturday visit ho sakta hai?&rdquo;).
          </p>
        ) : (
          <div className="max-h-60 space-y-2 overflow-y-auto pr-1 text-[13px]">
            {transcript.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl border px-3.5 py-2.5 leading-snug ${
                  item.role === "assistant"
                    ? "border-white/[0.06] bg-white/[0.03] text-slate-100"
                    : "ml-6 border-emerald-500/20 bg-emerald-500/10 text-emerald-100"
                }`}
              >
                <span className="mr-2 font-mono text-[10px] font-semibold uppercase text-slate-400">
                  {item.role === "assistant" ? "AI" : "You"}
                </span>
                {item.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#06090f]/80 p-3">
      <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 font-medium text-slate-100">{value || "—"}</div>
    </div>
  );
}

export function VoiceDemoClient({ project }: { project: DemoProject }) {
  const [callerName, setCallerName] = useState("Rahul Sharma");
  const [tokenData, setTokenData] = useState<{
    token: string;
    serverUrl: string;
    expiresInSec: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCall = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/demo-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callerName: callerName.trim() || "Property Buyer" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not start live call");
      setTokenData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect");
    } finally {
      setLoading(false);
    }
  }, [callerName]);

  if (tokenData) {
    return (
      <LiveKitRoom
        token={tokenData.token}
        serverUrl={tokenData.serverUrl}
        connect={true}
        audio={true}
        video={false}
        onDisconnected={() => setTokenData(null)}
      >
        <ActiveCallStage
          project={project}
          expiresInSec={tokenData.expiresInSec}
          onDisconnect={() => setTokenData(null)}
        />
      </LiveKitRoom>
    );
  }

  return (
    <div className="saas-card rounded-2xl p-6 sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
          <Phone className="h-5 w-5" />
        </span>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-400">
          max 03:00 cap
        </span>
      </div>

      <h2 className="mt-5 text-xl font-semibold tracking-tight text-white">
        Start Live Hinglish Voice Call
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
        Allow microphone access and hear Orbit AI qualify your enquiry using {project.projectName}&apos;s live data.
      </p>

      <div className="mt-6">
        <label className="block text-xs font-medium text-slate-300">
          Your Name
        </label>
        <input
          type="text"
          value={callerName}
          onChange={(e) => setCallerName(e.target.value)}
          placeholder="Enter your name"
          className="saas-input mt-1.5"
        />
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-950/40 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={() => void startCall()}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_28px_-8px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400 disabled:opacity-60"
      >
        <Phone className="h-4 w-4" />
        {loading ? "Connecting LiveKit..." : "Start Live Call (3-Min Demo)"}
      </button>

      <p className="mt-3.5 text-center text-[11px] text-slate-500">
        Rate limited to 10 demo calls/hour per IP · WebRTC audio over LiveKit Cloud
      </p>
    </div>
  );
}
