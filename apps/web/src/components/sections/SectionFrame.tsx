import * as React from "react";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";

export function SectionDivider({ light = false }: { light?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-full border-t",
        light ? "border-[rgba(242,242,242,0.18)]" : "border-[var(--line)]"
      )}
    >
      <div className="relative mx-auto w-[min(1224px,calc(100%-(var(--gutter)*2)))]">
        <span
          className={cn(
            "absolute -top-[3.5px] -left-[2.5px] block size-[6px]",
            light ? "bg-[#f2f2f2]" : "bg-[var(--ink)]"
          )}
        />
        <span
          className={cn(
            "absolute -top-[3.5px] -right-[2.5px] block size-[6px]",
            light ? "bg-[#f2f2f2]" : "bg-[var(--ink)]"
          )}
        />
      </div>
    </div>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "m-0 mb-[18px] inline-flex items-center gap-[9px] font-mono text-[11.5px] leading-[1.3] font-medium tracking-[0.07em] uppercase text-[var(--muted)] before:inline-block before:size-[6px] before:shrink-0 before:bg-[var(--or)]",
        className
      )}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useReveal<HTMLHeadingElement>();
  return (
    <h2
      ref={ref}
      className={cn(
        "reveal-target m-0 max-w-[760px] font-display text-[clamp(1.75rem,2.8vw+0.5rem,2.7rem)] leading-[1.13] font-semibold tracking-[-0.03em]",
        visible && "in",
        className
      )}
    >
      {children}
    </h2>
  );
}

export function SectionLead({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useReveal<HTMLParagraphElement>();
  return (
    <p
      ref={ref}
      className={cn(
        "reveal-target mt-[18px] mb-0 max-w-[620px] text-[1.08rem] leading-[1.62] text-[var(--muted)]",
        visible && "in",
        className
      )}
    >
      {children}
    </p>
  );
}

export function RevealBlock({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("reveal-target", visible && "in", className)}>
      {children}
    </div>
  );
}

export function OrbitLogo({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  return (
    <a
      href="#top"
      aria-label="OrbitAI home"
      className={cn(
        "group inline-flex w-fit items-center gap-2.5 font-display text-[20px] font-bold tracking-[-0.035em]",
        dark ? "text-[#f2f2f2]" : "text-[var(--ink)]",
        className
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-[9px] text-[var(--on-ink)] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-8",
          dark
            ? "border border-[rgba(242,242,242,0.2)] bg-[#1e1f12]"
            : "bg-[var(--ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] group-hover:bg-[#35361b]"
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3.2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-30 12 12)" />
        </svg>
      </span>
      OrbitAI
    </a>
  );
}

export function CopyButton({
  value,
  compact = false,
}: {
  value: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandboxed iframe
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[rgba(242,242,242,0.2)] bg-[rgba(242,242,242,0.06)] font-mono leading-none font-medium text-[#f2f2f2] transition-colors duration-200 hover:border-[var(--or)] hover:bg-[rgba(255,90,31,0.14)]",
        compact ? "px-2 py-1 text-[10.5px]" : "px-[11px] py-1.5 text-[11.5px]",
        copied && "border-[var(--tag)]! text-[var(--tag)]!"
      )}
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
