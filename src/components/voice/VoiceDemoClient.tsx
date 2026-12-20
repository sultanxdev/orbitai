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
  Flame,
  FileText,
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
            ? "Sent on WhatsApp"
            : data.skipped
              ? "Ready (WhatsApp demo mode)"
              : "Delivery failed",
        }));
      } else if (data.type === "transcript" && data.text) {
        setTranscript((prev) => [
          ...prev.slice(-14),
          { role: String(data.role || "assistant"), text: String(data.text) },
        ]);
      }
    } catch {
      // Ignore invalid packet
    }
  });

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="space-y-4">
      <RoomAudioRenderer />

      <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
              {state === "speaking"
                ? "AI Advisor Speaking..."
                : state === "thinking"
                  ? "Thinking..."
                  : state === "listening"
                    ? "Listening..."
                    : "Connecting..."}
            </span>
          </div>
          <span className="rounded-full bg-slate-800 px-3 py-1 font-mono text-xs text-slate-300">
            {mins}:{secs} cap
          </span>
        </div>

        <div className="my-5 flex h-20 items-center justify-center rounded-xl bg-slate-950/70 px-4">
          <BarVisualizer state={state} trackRef={audioTrack} barCount={7} className="h-14 w-full max-w-xs" />
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-100 hover:bg-slate-700"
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
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
          >
            <PhoneOff className="h-4 w-4" /> End Call
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-amber-400" /> Live Lead Extraction
          </h3>
          <div className="flex items-center gap-2">
            {leadState.heat && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                <Flame className="h-3 w-3" /> {leadState.heat} ({leadState.score}/100)
              </span>
            )}
            <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
              {leadState.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <InfoTile label="BHK" value={leadState.bhk} />
          <InfoTile label="Budget" value={leadState.budget} />
          <InfoTile label="Purpose" value={leadState.purpose} />
          <InfoTile label="Visit Slot" value={leadState.visitSlot} />
          <div className="col-span-2 rounded-xl bg-slate-950/70 p-3">
            <div className="text-xs text-slate-400">WhatsApp Brochure</div>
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

        <div className="mt-3 flex flex-wrap gap-3 text-xs">
          <a href={project.brochureUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-400 hover:underline">
            <FileText className="h-3.5 w-3.5" /> Project Brochure
          </a>
          <a href={project.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-400 hover:underline">
            <MapPin className="h-3.5 w-3.5" /> Site Location Pin
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Live Hinglish Transcript
        </div>
        {transcript.length === 0 ? (
          <p className="text-xs text-slate-500">
            Speak naturally once connected (e.g. &quot;3 BHK ka price kya hai, Saturday visit ho sakta hai?&quot;)
          </p>
        ) : (
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1 text-sm">
            {transcript.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-lg px-3 py-2 ${
                  item.role === "assistant"
                    ? "bg-slate-800/80 text-slate-100"
                    : "bg-emerald-950/60 text-emerald-200"
                }`}
              >
                <span className="mr-2 text-xs font-bold uppercase text-slate-400">
                  {item.role === "assistant" ? "AI" : "You"}:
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
    <div className="rounded-xl bg-slate-950/70 p-3">
      <div className="text-xs text-slate-400">{label}</div>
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
    <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-6 shadow-xl">
      <h2 className="text-lg font-semibold text-white">Start Live Hinglish Voice Call</h2>
      <p className="mt-1 text-sm text-slate-400">
        Allow microphone access and hear Orbit AI qualify your enquiry using {project.projectName}&apos;s live data.
      </p>

      <div className="mt-4">
        <label className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Your Name
        </label>
        <input
          type="text"
          value={callerName}
          onChange={(e) => setCallerName(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
        />
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={() => void startCall()}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-base font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
      >
        <Phone className="h-5 w-5" />
        {loading ? "Connecting LiveKit..." : "Start Live Call (3-Min Demo)"}
      </button>
    </div>
  );
}
