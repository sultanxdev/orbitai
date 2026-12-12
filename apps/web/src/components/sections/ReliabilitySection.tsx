import { RELIABILITY_CONTENT } from "@/data/landing-content";
import { Card } from "@/components/ui/card";
import { Eyebrow, RevealBlock, SectionHeading, SectionLead } from "./SectionFrame";

export function ReliabilitySection() {
  return (
    <section id="reliability" className="swiss-dark">
      <div className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16">
        <Eyebrow className="text-[var(--tag)]">
          {RELIABILITY_CONTENT.eyebrow}
        </Eyebrow>
        <SectionHeading>{RELIABILITY_CONTENT.title}</SectionHeading>
        <SectionLead>{RELIABILITY_CONTENT.lead}</SectionLead>

        <RevealBlock className="mt-12 grid grid-cols-5 rounded-[14px] border border-[var(--line)] bg-[rgba(242,242,242,0.03)] max-[960px]:grid-cols-1">
          {RELIABILITY_CONTENT.stages.map((stage, idx) => {
            const isLast = idx === RELIABILITY_CONTENT.stages.length - 1;
            return (
              <div
                key={stage.title}
                className="relative border-r border-[var(--line)] px-[18px] py-[22px] text-[13.5px] font-medium last:border-r-0 max-[960px]:border-r-0 max-[960px]:border-b max-[960px]:px-[18px] max-[960px]:pt-5 max-[960px]:pb-6 max-[960px]:last:border-b-0 max-[960px]:last:pb-5"
              >
                {stage.title}
                <span className="mt-1.5 block font-mono text-[10.5px] font-medium tracking-[0.05em] text-[var(--tag)] uppercase">
                  {stage.subtitle}
                </span>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 -right-[5px] z-[2] size-[9px] -translate-y-1/2 rotate-45 bg-[var(--or)] max-[960px]:top-auto max-[960px]:right-auto max-[960px]:-bottom-[5px] max-[960px]:left-1/2 max-[960px]:-translate-x-1/2 max-[960px]:translate-y-0"
                  />
                )}
              </div>
            );
          })}
        </RevealBlock>

        <RevealBlock className="mt-4 grid grid-cols-4 gap-4 max-[960px]:grid-cols-2 max-sm:grid-cols-1">
          {RELIABILITY_CONTENT.pillars.map((pillar) => (
            <Card
              key={pillar.title}
              className="p-6 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[3px] hover:border-[rgba(255,90,31,0.6)] hover:bg-[rgba(255,90,31,0.07)]"
            >
              <h3 className="m-0 text-[1.08rem] leading-[1.25] font-semibold tracking-[-0.015em]">
                {pillar.title}
              </h3>
              <p className="mt-2.5 mb-0 text-[14.5px] text-[var(--muted)]">
                {pillar.description}
              </p>
            </Card>
          ))}
        </RevealBlock>
      </div>
    </section>
  );
}
