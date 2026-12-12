import { useState } from "react";
import { FAQ_CONTENT, type FaqCategory } from "@/data/landing-content";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Eyebrow, RevealBlock, SectionHeading, SectionLead } from "./SectionFrame";

export function FaqSection() {
  const [category, setCategory] = useState<"all" | FaqCategory>("all");

  const filteredItems =
    category === "all"
      ? FAQ_CONTENT.items
      : FAQ_CONTENT.items.filter((item) => item.category === category);

  return (
    <section
      id="faq"
      className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16"
    >
      <div className="flex flex-col items-center text-center">
        <Eyebrow>{FAQ_CONTENT.eyebrow}</Eyebrow>
        <SectionHeading className="max-w-[680px]">
          {FAQ_CONTENT.title}
        </SectionHeading>
        <SectionLead className="mt-3.5 max-w-[560px]">
          {FAQ_CONTENT.lead}
        </SectionLead>

        <div
          role="tablist"
          aria-label="Filter FAQ by category"
          className="mt-7 flex flex-wrap justify-center gap-2"
        >
          {FAQ_CONTENT.categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-[9px] font-sans text-[13px] leading-none transition-colors duration-200",
                  active
                    ? "border-[var(--ink)] bg-[var(--ink)] font-semibold text-[var(--on-ink)]"
                    : "border-[var(--line)] bg-[var(--surface)] font-medium text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <RevealBlock className="mx-auto mt-8 max-w-[780px] overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_12px_32px_-20px_rgba(40,41,20,0.16)]">
        <Accordion type="multiple" defaultValue={["faq-1"]}>
          {filteredItems.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>
                <span className="flex items-baseline gap-3.5">
                  <span className="shrink-0 font-mono text-[11.5px] font-medium text-[var(--or)] tabular-nums">
                    {item.number}
                  </span>
                  {item.question}
                </span>
              </AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </RevealBlock>

      <div className="mx-auto mt-5 flex max-w-[780px] flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-[22px] py-4 text-[14.5px] text-[var(--muted)]">
        <span>{FAQ_CONTENT.helpText}</span>
        <a
          href={FAQ_CONTENT.helpCtaHref}
          className="group inline-flex items-center gap-1.5 font-semibold text-[var(--ink)] transition-colors duration-150 hover:text-[var(--or)]"
        >
          {FAQ_CONTENT.helpCtaLabel}
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
          >
            →
          </span>
        </a>
      </div>
    </section>
  );
}
