"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Phone, PhoneOff, Play, Volume2, VolumeX } from "lucide-react";

type CallStatus = "idle" | "playing" | "paused" | "ended";
type Speaker = "ai" | "human";

const PREVIEW_DURATION_SEC = 42;

function formatTime(sec: number) {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function AiRobotAvatar({ speaking }: { speaking: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36">
        {speaking && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-[#F45B2A]/18 [animation-duration:2s]"
            />
            <span
              aria-hidden="true"
              className="absolute -inset-2 rounded-full border-2 border-[#F45B2A]/35"
            />
          </>
        )}

        <svg
          viewBox="0 0 120 120"
          className={`relative z-10 h-full w-full transition-transform duration-300 ${
            speaking ? "scale-105" : "scale-100"
          }`}
          fill="none"
          aria-label="Riya AI voice robot"
        >
          <circle
            cx="60"
            cy="60"
            r="56"
            fill={speaking ? "#FCE9DF" : "#FFFFFF"}
            stroke={speaking ? "#F45B2A" : "#E5E3DB"}
            strokeWidth="2.5"
          />

          {/* Orbital antenna echoing OrbitAI mark */}
          <ellipse
            cx="60"
            cy="19"
            rx="15"
            ry="5"
            transform="rotate(-14 60 19)"
            stroke="#F45B2A"
            strokeWidth="2.2"
          />
          <circle cx="60" cy="19" r="3.5" fill="#F45B2A" />
          <line x1="60" y1="24" x2="60" y2="33" stroke="#202310" strokeWidth="3" strokeLinecap="round" />

          {/* Headset & ear cups */}
          <path d="M 28 62 C 28 40, 92 40, 92 62" stroke="#202310" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="21" y="54" width="10" height="22" rx="5" fill="#F45B2A" stroke="#202310" strokeWidth="2.2" />
          <rect x="89" y="54" width="10" height="22" rx="5" fill="#F45B2A" stroke="#202310" strokeWidth="2.2" />

          {/* Robot head & cream visor */}
          <rect x="31" y="34" width="58" height="50" rx="18" fill="#202310" />
          <rect x="38" y="42" width="44" height="28" rx="10" fill="#F7F6F2" />

          {/* Eyes */}
          <circle cx="49" cy="54" r={speaking ? "4.5" : "4"} fill="#F45B2A" />
          <circle cx="71" cy="54" r={speaking ? "4.5" : "4"} fill="#F45B2A" />
          <circle cx="50.5" cy="52.5" r="1.4" fill="#FFFFFF" />
          <circle cx="72.5" cy="52.5" r="1.4" fill="#FFFFFF" />

          {/* Speaking mouth bars */}
          {speaking ? (
            <g fill="#F45B2A">
              <rect x="51" y="62" width="3" height="5" rx="1.5" className="animate-pulse" />
              <rect x="56" y="60" width="3" height="8" rx="1.5" className="animate-pulse [animation-delay:120ms]" />
              <rect x="61" y="61" width="3" height="7" rx="1.5" className="animate-pulse [animation-delay:240ms]" />
              <rect x="66" y="62" width="3" height="5" rx="1.5" className="animate-pulse [animation-delay:80ms]" />
            </g>
          ) : (
            <path d="M 52 63 Q 60 67 68 63" stroke="#202310" strokeWidth="2.4" strokeLinecap="round" />
          )}

          {/* Mic boom */}
          <path d="M 26 74 Q 30 88 52 84" stroke="#202310" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="53" cy="84" r="3" fill="#F45B2A" />

          {/* Shoulders */}
          <path d="M 38 106 C 38 92, 82 92, 82 106" fill="#202310" stroke="#202310" strokeWidth="2" />
          <circle cx="60" cy="99" r="3" fill="#F45B2A" />
        </svg>
      </div>

      <span className="mt-3 font-display text-sm font-bold text-[#202310]">AI Agent</span>
    </div>
  );
}

function HumanBuyerAvatar({ speaking }: { speaking: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36">
        {speaking && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-[#202310]/15 [animation-duration:2s]"
            />
            <span
              aria-hidden="true"
              className="absolute -inset-2 rounded-full border-2 border-[#202310]/30"
            />
          </>
        )}

        <svg
          viewBox="0 0 120 120"
          className={`relative z-10 h-full w-full transition-transform duration-300 ${
            speaking ? "scale-105" : "scale-100"
          }`}
          fill="none"
          aria-label="Human homebuyer on phone call"
        >
          <circle
            cx="60"
            cy="60"
            r="56"
            fill={speaking ? "#EFECE3" : "#FFFFFF"}
            stroke={speaking ? "#202310" : "#E5E3DB"}
            strokeWidth="2.5"
          />

          {/* Shoulders & shirt */}
          <path d="M 32 108 C 34 86, 86 86, 88 108" fill="#393C24" />
          <path d="M 52 87 L 60 98 L 68 87" fill="#F7F6F2" />
          <rect x="53" y="75" width="14" height="14" rx="4" fill="#EBBF9A" />

          {/* Face & hair */}
          <ellipse cx="60" cy="56" rx="21" ry="23" fill="#F2CAA7" stroke="#202310" strokeWidth="2.2" />
          <path
            d="M 38 54 C 36 34, 50 28, 63 29 C 76 30, 84 40, 82 54 C 78 44, 71 42, 60 42 C 49 42, 42 46, 38 54 Z"
            fill="#202310"
          />

          {/* Eyes */}
          <circle cx="52" cy="56" r="2.6" fill="#202310" />
          <circle cx="68" cy="56" r="2.6" fill="#202310" />

          {/* Mouth */}
          {speaking ? (
            <ellipse cx="60" cy="68" rx="5" ry="3.8" fill="#202310" />
          ) : (
            <path d="M 53 66 Q 60 71 67 66" stroke="#202310" strokeWidth="2.3" strokeLinecap="round" />
          )}

          {/* Smartphone held to ear */}
          <g transform="translate(27, 50) rotate(-18)">
            <rect x="0" y="0" width="14" height="27" rx="4" fill="#202310" stroke="#F7F6F2" strokeWidth="1.2" />
            <rect x="2.5" y="4" width="9" height="17" rx="1.5" fill="#F45B2A" fillOpacity="0.85" />
          </g>
          <circle cx="36" cy="70" r="6" fill="#EBBF9A" stroke="#202310" strokeWidth="1.8" />
        </svg>
      </div>

      <span className="mt-3 font-display text-sm font-bold text-[#202310]">Homebuyer</span>
    </div>
  );
}

export function SampleCallShowcase({
  audioSrc = "/audio/sample-call.mp3",
}: {
  audioSrc?: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const [status, setStatus] = useState<CallStatus>("idle");
  const [muted, setMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(PREVIEW_DURATION_SEC);
  const [usingRealAudio, setUsingRealAudio] = useState<boolean | null>(null);

  const isActive = status === "playing" || status === "paused";
  const isPlaying = status === "playing";

  // Alternate active speaker naturally across the call timeline
  const progress = duration > 0 ? elapsed / duration : 0;
  const activeSpeaker: Speaker | null = isPlaying
    ? Math.floor(progress * 4) % 2 === 0
      ? "ai"
      : "human"
    : null;

  const setupAudioGraph = () => {
    const audio = audioRef.current;
    if (!audio || sourceNodeRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceNodeRef.current = source;
    } catch {
      // Fall back to synthetic wave animation if Web Audio cannot attach
    }
  };

  const handleStartOrEnd = async () => {
    if (isActive) {
      if (audioRef.current) {
        audioRef.current.pause();
        try {
          audioRef.current.currentTime = 0;
        } catch {
          // ignore if unloaded
        }
      }
      setElapsed(0);
      setStatus("idle");
      return;
    }

    const audio = audioRef.current;
    if (usingRealAudio !== false && audio) {
      try {
        setupAudioGraph();
        if (audioCtxRef.current?.state === "suspended") {
          await audioCtxRef.current.resume();
        }
        audio.muted = muted;
        audio.currentTime = 0;
        setElapsed(0);
        await audio.play();
        setUsingRealAudio(true);
        setStatus("playing");
        return;
      } catch {
        setUsingRealAudio(false);
      }
    }

    setElapsed(0);
    setStatus("playing");
  };

  const handlePauseOrResume = async () => {
    if (!isActive) return;

    if (isPlaying) {
      if (usingRealAudio && audioRef.current) {
        audioRef.current.pause();
      }
      setStatus("paused");
      return;
    }

    if (usingRealAudio && audioRef.current) {
      try {
        await audioRef.current.play();
      } catch {
        setUsingRealAudio(false);
      }
    }
    setStatus("playing");
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  };

  // Preview timer when real audio file isn't added yet
  useEffect(() => {
    if (!isPlaying || usingRealAudio === true) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 0.1 >= duration) {
          setStatus("ended");
          return duration;
        }
        return Number((prev + 0.1).toFixed(2));
      });
    }, 100);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, usingRealAudio, duration]);

  // Live waveform graph between AI and Human
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 320;
    const height = canvas.clientHeight || 96;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bars = 28;
    const freqData = new Uint8Array(32);
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const midY = height / 2;
      const gap = width / bars;
      const barW = Math.max(3, gap * 0.45);

      const isAi = activeSpeaker === "ai";
      const activeColor = muted
        ? "rgba(115, 117, 109, 0.35)"
        : isAi
          ? "#F45B2A"
          : "#202310";

      if (isPlaying && !muted && usingRealAudio && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
      }

      // Clean connecting phone line
      ctx.save();
      ctx.strokeStyle = "#E5E3DB";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();
      ctx.restore();

      for (let i = 0; i < bars; i++) {
        const edgeFade = Math.sin((i / (bars - 1)) * Math.PI);
        let amp = 0.08;

        if (isPlaying && !muted) {
          if (usingRealAudio && analyserRef.current) {
            const val = freqData[i % freqData.length] / 255;
            amp = Math.max(0.12, val * 0.92 * (0.35 + edgeFade * 0.65));
          } else {
            const wA = Math.sin(phase + i * 0.5);
            const wB = Math.cos(phase * 1.4 - i * 0.34);
            amp = (0.24 + Math.abs(wA * 0.45 + wB * 0.25)) * (0.28 + edgeFade * 0.72);
          }
        } else if (status === "paused") {
          amp = 0.14 + Math.abs(Math.sin(i * 0.7)) * 0.2 * edgeFade;
        }

        const barH = Math.max(4, amp * (height - 16));
        const x = i * gap + (gap - barW) / 2;
        const y = midY - barH / 2;

        ctx.fillStyle = isPlaying
          ? activeColor
          : status === "paused"
            ? "rgba(244, 91, 42, 0.38)"
            : "rgba(115, 117, 109, 0.26)";

        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, barW / 2);
        ctx.fill();
      }

      phase += isAi ? 0.17 : 0.13;
      if (isPlaying) {
        rafRef.current = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, status, activeSpeaker, muted, usingRealAudio]);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            setDuration(d);
            setUsingRealAudio(true);
          }
        }}
        onTimeUpdate={(e) => {
          if (usingRealAudio) setElapsed(e.currentTarget.currentTime);
        }}
        onEnded={() => {
          setStatus("ended");
          setElapsed(duration);
        }}
        onError={() => {
          setUsingRealAudio(false);
        }}
      />

      {/* Frameless visual stage floating directly on #F7F6F2 */}
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-8">
        <AiRobotAvatar speaking={activeSpeaker === "ai" && !muted} />

        <div className="flex min-w-0 flex-col items-center">
          <canvas
            ref={canvasRef}
            className="h-[80px] w-full sm:h-[104px]"
            aria-label="Live audio call waveform graph"
          />
          <span className="mt-2 font-mono text-xs font-semibold tabular-nums text-[#73756D]">
            {formatTime(elapsed)}
          </span>
        </div>

        <HumanBuyerAvatar speaking={activeSpeaker === "human" && !muted} />
      </div>

      {/* Exactly 3 controls: Start/End, Pause/Resume, Mute */}
      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleStartOrEnd}
          className={`inline-flex min-w-[132px] cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 text-[13.5px] font-semibold transition ${
            isActive
              ? "bg-[#202310] text-[#F7F6F2] hover:bg-[#313519]"
              : "bg-[#F45B2A] text-white shadow-[0_12px_28px_-14px_rgba(244,91,42,0.65)] hover:bg-[#e04c1d]"
          }`}
        >
          {isActive ? (
            <>
              <PhoneOff className="h-4 w-4" />
              End Call
            </>
          ) : (
            <>
              <Phone className="h-4 w-4" />
              Start Call
            </>
          )}
        </button>

        <button
          type="button"
          disabled={!isActive}
          onClick={handlePauseOrResume}
          className={`inline-flex min-w-[122px] items-center justify-center gap-2 rounded-full border px-6 py-3 text-[13.5px] font-semibold transition ${
            isActive
              ? "cursor-pointer border-[#E5E3DB] bg-white text-[#202310] hover:border-[#202310]/30"
              : "cursor-not-allowed border-[#E5E3DB] bg-[#F7F6F2] text-[#73756D]/60"
          }`}
        >
          {status === "paused" ? (
            <>
              <Play className="h-4 w-4 fill-current" />
              Resume
            </>
          ) : (
            <>
              <Pause className="h-4 w-4" />
              Pause
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleToggleMute}
          className={`inline-flex min-w-[118px] cursor-pointer items-center justify-center gap-2 rounded-full border px-6 py-3 text-[13.5px] font-semibold transition ${
            muted
              ? "border-[#202310] bg-[#202310] text-[#F7F6F2]"
              : "border-[#E5E3DB] bg-white text-[#202310] hover:border-[#202310]/30"
          }`}
        >
          {muted ? (
            <>
              <VolumeX className="h-4 w-4" />
              Unmute
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4" />
              Mute
            </>
          )}
        </button>
      </div>
    </div>
  );
}
