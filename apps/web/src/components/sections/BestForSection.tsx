import { BEST_FOR_CONTENT } from "@/data/landing-content";
import { Card } from "@/components/ui/card";
import { Eyebrow, RevealBlock, SectionHeading, SectionLead } from "./SectionFrame";

export function BestForSection() {
  return (
    <section
      id="best-for"
      className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16"
    >
      <Eyebrow>{BEST_FOR_CONTENT.eyebrow}</Eyebrow>
      <SectionHeading>{BEST_FOR_CONTENT.title}</SectionHeading>
      <SectionLead>{BEST_FOR_CONTENT.lead}</SectionLead>

      <RevealBlock className="mt-12 grid grid-cols-3 gap-px overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--line)] max-[960px]:grid-cols-1">
        {BEST_FOR_CONTENT.audiences.map((item) => (
          <div
            key={item.number}
            className="bg-[var(--surface)] p-7 transition-colors duration-250 hover:bg-[color-mix(in_srgb,var(--or)_4%,var(--surface))]"
          >
            <span className="mb-6 block font-mono text-[12px] font-medium text-[var(--or)] tabular-nums">
              {item.number}
            </span>
            <h3 className="m-0 text-[1.08rem] leading-[1.25] font-semibold tracking-[-0.015em]">
              {item.title}
            </h3>
            <p className="mt-2.5 mb-0 text-[15px] text-[var(--muted)]">
              {item.description}
            </p>
          </div>
        ))}
      </RevealBlock>

      <RevealBlock className="mt-5 grid grid-cols-2 items-stretch gap-5 max-[960px]:grid-cols-1">
        <Card className="border-t-2 border-t-[var(--ok-green)] p-6">
          <h3 className="m-0 mb-3.5 text-[1.02rem] leading-[1.25] font-semibold tracking-[-0.015em]">
            {BEST_FOR_CONTENT.strongFitTitle}
          </h3>
          <div>
            {BEST_FOR_CONTENT.strongFit.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-[6px] border-t border-[var(--line)] px-1.5 py-2.5 text-[13.5px] tabular-nums transition-colors duration-150 hover:bg-[var(--pill)]"
              >
                <span>{row.label}</span>
                <em className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ok-soft)] px-[9px] py-1 font-mono text-[10.5px] font-medium not-italic whitespace-nowrap text-[#215b34]">
                  {row.badge}
                </em>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="m-0 mb-3.5 text-[1.02rem] leading-[1.25] font-semibold tracking-[-0.015em]">
            {BEST_FOR_CONTENT.notFitTitle}
          </h3>
          <div>
            {BEST_FOR_CONTENT.notFit.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2 rounded-[6px] border-t border-[var(--line)] px-1.5 py-2.5 text-[13.5px] tabular-nums transition-colors duration-150 hover:bg-[var(--pill)]"
              >
                <span>{row.label}</span>
                <em className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pill)] px-[9px] py-1 font-mono text-[10.5px] font-medium not-italic whitespace-nowrap">
                  {row.badge}
                </em>
              </div>
            ))}
          </div>
        </Card>
      </RevealBlock>
    </section>
  );
}
