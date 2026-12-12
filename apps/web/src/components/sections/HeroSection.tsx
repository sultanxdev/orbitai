import { useEffect, useMemo, useState } from "react";
import { Building2, CalendarCheck, Phone, AudioLines } from "lucide-react";
import { HERO_CONTENT } from "@/data/landing-content";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface HalftoneDot {
  x: number;
  y: number;
  fill: string;
  opacity: string;
  twinkleClass?: string;
}

function generateHeroDots(): HalftoneDot[] {
  const cols = 80;
  const rows = 40;
  const step = 14;
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const dots: HalftoneDot[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dx = (c - cols / 2) / (cols * 0.44);
      const dy = (r - rows / 2) / (rows * 0.46);
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 1.05) continue;
      const q = rand();
      if (q < 0.72) {
        const isAccent = q < 0.045 && dist < 0.82;
        const twinkleClass = isAccent ? (rand() < 0.5 ? "tw" : "tw2") : undefined;
        dots.push({
          x: c * step,
          y: r * step,
          fill: isAccent ? "#ff5a1f" : "#282914",
          opacity: isAccent ? "0.22" : (0.04 + (1 - dist) * 0.065).toFixed(3),
          twinkleClass,
        });
      }
    }
  }
  return dots;
}

const TILE_ICONS = [Phone, AudioLines, Building2, CalendarCheck];

export function HeroSection() {
  const [iconIndex, setIconIndex] = useState(0);
  const dots = useMemo(() => generateHeroDots(), []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setIconIndex((prev) => (prev + 1) % TILE_ICONS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="hero">
      <div className="swiss-frame">
        <div
          className="relative flex flex-col items-center overflow-hidden px-8 py-[clamp(76px,10.5vh,118px)] pb-[clamp(70px,9.5vh,108px)] text-center max-sm:px-[18px] max-sm:py-[54px] max-sm:pb-[50px]"
          style={{
            background:
              "radial-gradient(ellipse 60% 42% at 50% 0%, rgba(255, 90, 31, .05), transparent 70%), radial-gradient(ellipse 72% 48% at 50% 10%, rgba(201, 200, 169, .18), transparent 72%)",
          }}
        >
          <span
            aria-hidden="true"
            className="absolute top-[18px] left-6 z-[1] font-mono text-[10.5px] leading-none font-medium tracking-[0.08em] text-[rgba(40,41,20,0.4)] uppercase select-none max-sm:hidden"
          >
            {HERO_CONTENT.metaLeft}
          </span>
          <span
            aria-hidden="true"
            className="absolute top-[18px] right-6 z-[1] font-mono text-[10.5px] leading-none font-medium tracking-[0.08em] text-[rgba(40,41,20,0.4)] uppercase select-none max-sm:hidden"
          >
            {HERO_CONTENT.metaRight}
          </span>

          <svg
            className="hero-dots pointer-events-none absolute inset-0 z-0 size-full"
            viewBox="0 0 1120 560"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {dots.map((d, idx) => (
              <rect
                key={idx}
                x={d.x}
                y={d.y}
                width={3}
                height={3}
                fill={d.fill}
                opacity={d.opacity}
                className={d.twinkleClass}
              />
            ))}
          </svg>

          <div className="relative z-[1] flex w-full flex-col items-center">
            <a
              href={HERO_CONTENT.pillHref}
              className="group inline-flex items-center gap-2.5 rounded-full border border-[rgba(40,41,20,0.14)] bg-[var(--surface)] py-[5px] pr-3.5 pl-[5px] shadow-[0_3px_12px_-4px_rgba(40,41,20,0.1)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[1px] hover:border-[rgba(40,41,20,0.28)] hover:shadow-[0_8px_18px_-6px_rgba(40,41,20,0.15)] max-sm:flex-wrap max-sm:justify-center max-sm:gap-1.5 max-sm:px-3 max-sm:py-1.5"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-[11px] py-[5px] text-[12px] leading-none font-semibold text-[var(--on-ink)]">
                <span className="pulse-dot" aria-hidden="true" />
                {HERO_CONTENT.pillBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--muted)]">
                {HERO_CONTENT.pillLabel}
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
                >
                  →
                </span>
              </span>
            </a>

            <h1 className="m-0 mt-7 max-w-[900px] font-display text-[clamp(2.55rem,5.2vw,4.45rem)] leading-[1.07] font-bold tracking-[-0.04em] text-[var(--ink)]">
              {HERO_CONTENT.headlineLine1}
              <br />
              <span className="inline-block">
                <button
                  type="button"
                  onClick={() =>
                    setIconIndex((prev) => (prev + 1) % TILE_ICONS.length)
                  }
                  aria-hidden="true"
                  tabIndex={-1}
                  title="Inbound voice workflow"
                  className="relative mr-[0.16em] inline-grid size-[0.84em] cursor-pointer place-items-center overflow-hidden rounded-[14px] max-sm:rounded-[11px] border-0 p-0 align-[-0.14em] text-white shadow-[0_12px_26px_-8px_rgba(255,90,31,0.55),inset_0_1px_0_rgba(255,255,255,0.36)] transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.04] hover:shadow-[0_16px_30px_-8px_rgba(255,90,31,0.65),inset_0_1px_0_rgba(255,255,255,0.42)]"
                  style={{
                    background:
                      "linear-gradient(140deg, #ff672e 0%, #ff5a1f 55%, #de440d 100%)",
                  }}
                >
                  {TILE_ICONS.map((Icon, i) => (
                    <Icon
                      key={i}
                      strokeWidth={2.1}
                      className={cn(
                        "absolute size-[52%] transition-all duration-380 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        i === iconIndex
                          ? "translate-y-0 scale-100 opacity-100"
                          : "translate-y-1 scale-[0.78] opacity-0"
                      )}
                    />
                  ))}
                </button>
                {HERO_CONTENT.headlineLine2Prefix}{" "}
                <span className="text-[var(--or)]">
                  {HERO_CONTENT.headlineLine2Accent}
                </span>
              </span>
            </h1>

            <p className="m-0 mt-6 max-w-[610px] text-[clamp(1rem,1.3vw,1.125rem)] leading-[1.62] text-[var(--muted)] text-balance">
              {HERO_CONTENT.subtitle}
            </p>

            <div className="mt-[34px] flex flex-wrap justify-center gap-3.5 max-sm:w-full">
              <Button asChild className="max-sm:w-full">
                <a href={HERO_CONTENT.primaryCta.href}>
                  {HERO_CONTENT.primaryCta.label}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
                  >
                    →
                  </span>
                </a>
              </Button>
              <Button asChild variant="secondary" className="max-sm:w-full">
                <a href={HERO_CONTENT.secondaryCta.href}>
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 12 12"
                    fill="#ff5a1f"
                    aria-hidden="true"
                  >
                    <path d="M2.2 1.4 10.6 6 2.2 10.6Z" />
                  </svg>
                  {HERO_CONTENT.secondaryCta.label}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
                  >
                    →
                  </span>
                </a>
              </Button>
            </div>

            <p className="m-0 mt-6 font-mono text-[12px] leading-[1.4] font-medium tracking-[0.03em] text-[rgba(40,41,20,0.56)]">
              {HERO_CONTENT.caption}
            </p>
          </div>
        </div>

        {/* Bottom 5-Column Architectural Numbered Capability Strip */}
        <div className="grid grid-cols-5 gap-px border-t border-[var(--line)] bg-[var(--line)] max-[960px]:grid-cols-3 max-sm:grid-cols-2">
          {HERO_CONTENT.capabilityStrip.map((item, idx) => (
            <span
              key={item.number}
              className={cn(
                "flex items-center justify-center gap-[7px] bg-[var(--bg)] px-3 py-4 text-center font-mono text-[11px] leading-[1.3] font-medium tracking-[0.06em] text-[var(--muted)] uppercase transition-colors duration-200 hover:bg-[var(--surface)] hover:text-[var(--ink)]",
                idx === HERO_CONTENT.capabilityStrip.length - 1 &&
                  "max-sm:col-span-full"
              )}
            >
              <b className="font-semibold text-[var(--or)] tabular-nums">
                {item.number}
              </b>{" "}
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
