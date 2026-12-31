import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";

const ROWS = [
  { y: 0, h: 78, widths: [30, 28, 26, 22, 18, 12, 7, 4] },
  { y: 80, h: 82, widths: [30, 26, 22, 17, 11, 6, 3] },
  { y: 164, h: 84, widths: [28, 24, 18, 12, 6, 3] },
  { y: 250, h: 84, widths: [26, 20, 14, 8, 4] },
  { y: 336, h: 84, widths: [28, 24, 18, 12, 6, 3] },
  { y: 422, h: 82, widths: [30, 26, 22, 17, 11, 6, 3] },
  { y: 506, h: 78, widths: [30, 28, 26, 22, 18, 12, 7, 4] },
];

function FlutedGlassSide({ side }: { side: "left" | "right" }) {
  const isRight = side === "right";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 584"
      preserveAspectRatio={isRight ? "xMaxYMid slice" : "xMinYMid slice"}
      className={`pointer-events-none absolute inset-y-0 h-full w-[76px] opacity-75 sm:w-[220px] sm:opacity-100 lg:w-[290px] ${
        isRight ? "right-0" : "left-0"
      }`}
    >
      <defs>
        {/* Cylindrical backlit fluted glass gradient */}
        <linearGradient id={`flute-${side}-a`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#140D08" />
          <stop offset="28%" stopColor="#7A1A05" />
          <stop offset="68%" stopColor="#F45B2A" />
          <stop offset="88%" stopColor="#FF9B71" />
          <stop offset="100%" stopColor="#3B0F05" />
        </linearGradient>
        <linearGradient id={`flute-${side}-b`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#140D08" />
          <stop offset="28%" stopColor="#8C1E06" />
          <stop offset="68%" stopColor="#F45B2A" />
          <stop offset="88%" stopColor="#FFAD87" />
          <stop offset="100%" stopColor="#2F0B04" />
        </linearGradient>
        <linearGradient
          id={`flute-vert-${side}`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
        </linearGradient>
        <linearGradient
          id={`flute-horiz-${side}`}
          x1={isRight ? "1" : "0"}
          y1="0"
          x2={isRight ? "0" : "1"}
          y2="0"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id={`flute-mask-${side}`}>
          <rect
            x="0"
            y="0"
            width="280"
            height="584"
            fill={`url(#flute-horiz-${side})`}
          />
          <rect
            x="0"
            y="0"
            width="280"
            height="584"
            fill={`url(#flute-vert-${side})`}
            style={{ mixBlendMode: "multiply" }}
          />
        </mask>
      </defs>

      <g mask={`url(#flute-mask-${side})`}>
        {ROWS.map((row, rIdx) => {
          let cursor = 0;
          return row.widths.map((w, cIdx) => {
            const gap = 3;
            const x = isRight ? 280 - cursor - w : cursor;
            cursor += w + gap;
            const isSliver = cIdx >= row.widths.length - 2;
            const vPad = isSliver ? 10 : 2;
            const opacity = Math.max(0.22, 1 - cIdx * 0.125);

            return (
              <rect
                key={`${side}-${rIdx}-${cIdx}`}
                x={x}
                y={row.y + vPad}
                width={w}
                height={row.h - vPad * 2}
                rx={isSliver ? Math.max(1.5, w / 2) : 6}
                fill={
                  (rIdx + cIdx) % 2 === 0
                    ? `url(#flute-${side}-a)`
                    : `url(#flute-${side}-b)`
                }
                opacity={opacity}
              />
            );
          });
        })}
      </g>
    </svg>
  );
}

export function RibbedCtaSection() {
  return (
    <section className="relative mx-auto w-full max-w-[1200px] py-10 sm:px-8 sm:py-20 lg:px-10">
      <div className="relative overflow-hidden rounded-none border-y border-[#202310] bg-[#121409] px-6 py-16 text-center text-[#F7F6F2] shadow-none ring-1 ring-inset ring-white/[0.06] sm:rounded-[28px] sm:border sm:px-16 sm:py-28 sm:shadow-[0_28px_70px_-32px_rgba(32,35,16,0.55)] sm:ring-white/[0.08]">
        {/* Backlit fluted glass ribs on left & right */}
        <FlutedGlassSide side="left" />
        <FlutedGlassSide side="right" />

        {/* Subtle ambient edge warmth so ribs glow into the dark olive canvas */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-1/2 h-[380px] w-[300px] -translate-y-1/2 rounded-full opacity-25 blur-[80px]"
          style={{ background: "#F45B2A" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-1/2 h-[380px] w-[300px] -translate-y-1/2 rounded-full opacity-25 blur-[80px]"
          style={{ background: "#F45B2A" }}
        />

        {/* Smooth dark center vignette for effortless text contrast */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 76% at 50% 50%, rgba(18, 20, 9, 0.96) 0%, rgba(18, 20, 9, 0.78) 62%, rgba(18, 20, 9, 0.1) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#FCE9DF]/70">
            Ready to deploy
          </div>

          <h2 className="mt-3.5 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:mt-4 sm:text-[48px] sm:leading-[1.08] sm:tracking-[-0.035em] lg:text-[54px]">
            Call every property lead
            <br />
            in 30 seconds<span className="text-[#F45B2A]">.</span>
          </h2>

          <p className="mx-auto mt-3.5 max-w-lg text-[13.5px] leading-relaxed text-[#E5E3DB]/78 sm:mt-4 sm:text-[16px]">
            Connect your Meta Ads or Google Ads form, test live in your browser on LiveKit Cloud, and switch to your self-hosted VPS whenever you&apos;re ready.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:mt-9 sm:flex-row sm:items-center sm:gap-3">
            <Link
              href="/demo"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7F6F2] px-6 py-3 text-[13.5px] font-semibold text-[#202310] shadow-[0_0_0_1px_rgba(244,91,42,0.55),0_12px_28px_-12px_rgba(244,91,42,0.45)] transition hover:bg-white sm:w-auto"
            >
              <Play className="h-3.5 w-3.5 fill-[#F45B2A] text-[#F45B2A]" />
              Try live demo
              <ArrowRight className="h-3.5 w-3.5 text-[#202310]" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-3 text-[13.5px] font-semibold text-[#F7F6F2] backdrop-blur-sm transition hover:border-white/40 hover:bg-white/[0.1] sm:w-auto"
            >
              Open dashboard
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.11em] text-[#E5E3DB]/60 sm:mt-7 sm:gap-x-4 sm:text-[10px] sm:tracking-[0.12em]">
            <span>Meta &amp; Google Ads</span>
            <span className="text-[#F45B2A]">·</span>
            <span>TRAI 09:00–20:45 IST</span>
            <span className="text-[#F45B2A]">·</span>
            <span>180s safety cap</span>
            <span className="text-[#F45B2A]">·</span>
            <span>No payment gateway</span>
          </div>
        </div>
      </div>
    </section>
  );
}
