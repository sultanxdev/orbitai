import { PILOT_CONTENT } from "@/data/landing-content";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow, RevealBlock, SectionHeading, SectionLead } from "./SectionFrame";

export function PilotSection() {
  return (
    <section
      id="pilot"
      className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16"
    >
      <Eyebrow>{PILOT_CONTENT.eyebrow}</Eyebrow>
      <SectionHeading>{PILOT_CONTENT.title}</SectionHeading>
      <SectionLead>{PILOT_CONTENT.lead}</SectionLead>

      <RevealBlock className="mt-12 grid grid-cols-3 gap-4 max-[960px]:grid-cols-1">
        {PILOT_CONTENT.steps.map((step) => (
          <Card
            key={step.number}
            className="p-7 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[rgba(255,90,31,0.55)]"
          >
            <span className="mb-6 block font-mono text-[12px] font-medium text-[var(--or)] tabular-nums">
              {step.number}
            </span>
            <h3 className="m-0 text-[1.08rem] leading-[1.25] font-semibold tracking-[-0.015em]">
              {step.title}
            </h3>
            <p className="mt-2.5 mb-0 text-[15px] text-[var(--muted)]">
              {step.description}
            </p>
          </Card>
        ))}
      </RevealBlock>

      <div className="mt-8">
        <Button asChild>
          <a href={PILOT_CONTENT.ctaHref}>
            {PILOT_CONTENT.ctaLabel}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
            >
              →
            </span>
          </a>
        </Button>
      </div>
    </section>
  );
}
