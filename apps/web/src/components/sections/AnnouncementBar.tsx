import { useState } from "react";
import { ANNOUNCEMENT_BAR } from "@/data/landing-content";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      id="top-bar"
      role="region"
      aria-label="Announcement"
      className="relative flex min-h-[38px] items-center justify-center border-b border-[rgba(242,242,242,0.1)] bg-[#191a0d] px-[44px] py-2 pt-[calc(8px+env(safe-area-inset-top,0px))] max-sm:px-3.5 max-sm:pr-[38px] text-center font-mono text-[12.5px] max-sm:text-[11.5px] leading-[1.4] tracking-[-0.01em] text-[rgba(242,242,242,0.9)]"
    >
      <div className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2">
        <span className="pulse-dot" aria-hidden="true" />
        <span>{ANNOUNCEMENT_BAR.message}</span>
        <a
          href={ANNOUNCEMENT_BAR.ctaHref}
          className="font-medium whitespace-nowrap text-white underline underline-offset-[3px] transition-colors hover:text-[var(--tag)]"
        >
          {ANNOUNCEMENT_BAR.ctaLabel}
        </a>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute top-1/2 right-3 grid size-[26px] -translate-y-1/2 cursor-pointer place-items-center rounded-[6px] border-0 bg-transparent text-[17px] leading-none text-[rgba(242,242,242,0.58)] transition-colors hover:bg-[rgba(242,242,242,0.1)] hover:text-white"
      >
        &times;
      </button>
    </div>
  );
}
