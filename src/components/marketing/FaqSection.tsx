"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqSection({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="relative scroll-mt-24 bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-[1200px] px-6 pb-8 pt-16 sm:px-8 sm:pb-12 sm:pt-24 lg:px-10">
        {/* Centered Header with guaranteed spacing below */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-[#202310] sm:text-4xl">
            Frequently asked<span className="text-[#F45B2A]">.</span>
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-[#73756D] sm:text-[15px]">
            Quick answers on connecting your ads, 30-second callbacks, multi-project setup, and calling rules.
          </p>
        </div>

        {/* Single refined editorial accordion container with silky smooth expand */}
        <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-[#E5E3DB] bg-white shadow-[0_18px_48px_-34px_rgba(32,35,16,0.24)] sm:mt-12">
          <div className="divide-y divide-[#E5E3DB]/80">
            {items.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`relative transition-colors duration-200 ${
                    isOpen ? "bg-[#FFFCFA]" : "hover:bg-[#FAF9F5]"
                  }`}
                >
                  {/* Subtle left orange accent indicator when open */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-[3px] bg-[#F45B2A] transition-opacity duration-200 ${
                      isOpen ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F45B2A]/50 sm:px-7 sm:py-5"
                  >
                    <div className="flex items-start gap-3.5 sm:items-center sm:gap-4">
                      <span
                        className={`mt-0.5 w-6 shrink-0 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-200 sm:mt-0 ${
                          isOpen ? "text-[#F45B2A]" : "text-[#73756D]"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[#202310] sm:text-[15.5px]">
                        {item.q}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        isOpen
                          ? "rotate-45 border-[#F45B2A]/35 bg-[#FCE9DF] text-[#F45B2A]"
                          : "border-[#E5E3DB] bg-[#F7F6F2] text-[#73756D]"
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  {/* Smooth CSS grid-row height transition */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 pl-[3.65rem] text-[13.5px] leading-[1.7] text-[#73756D] sm:px-7 sm:pb-6 sm:pl-[4.25rem] sm:text-[14px]">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet centered contact line */}
        <p className="mt-7 text-center text-[13px] text-[#73756D] sm:mt-8">
          Have a setup question?{" "}
          <a
            href="mailto:hello@orbitai.sultanx.dev"
            className="font-semibold text-[#202310] underline decoration-[#E5E3DB] underline-offset-4 transition hover:text-[#F45B2A] hover:decoration-[#F45B2A]"
          >
            hello@orbitai.sultanx.dev
          </a>
        </p>
      </div>
    </section>
  );
}
