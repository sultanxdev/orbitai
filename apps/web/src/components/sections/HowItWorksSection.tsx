import { HOW_IT_WORKS_CONTENT } from "@/data/landing-content";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Eyebrow, RevealBlock, SectionHeading } from "./SectionFrame";

export function HowItWorksSection() {
  return (
    <section
      id="how"
      className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16"
    >
      <Eyebrow>{HOW_IT_WORKS_CONTENT.eyebrow}</Eyebrow>
      <SectionHeading>{HOW_IT_WORKS_CONTENT.title}</SectionHeading>

      <RevealBlock className="mt-12 grid grid-cols-4 gap-4 max-[960px]:grid-cols-2 max-sm:grid-cols-1">
        {HOW_IT_WORKS_CONTENT.steps.map((step) => (
          <Card
            key={step.number}
            className="flex flex-col p-6 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[rgba(255,90,31,0.55)] hover:shadow-[0_16px_32px_-24px_rgba(40,41,20,0.35)]"
          >
            <span className="mb-6 block font-mono text-[12px] font-medium text-[var(--or)] tabular-nums">
              {step.number}
            </span>
            <h3 className="m-0 text-[1.08rem] leading-[1.25] font-semibold tracking-[-0.015em]">
              {step.title}
            </h3>
            <p className="mt-2.5 mb-[22px] grow text-[14.5px] text-[var(--muted)]">
              {step.description}
            </p>
            {step.tag && <Badge variant="tag">{step.tag}</Badge>}
          </Card>
        ))}
      </RevealBlock>

      <p className="mt-7 mb-0 inline-block max-w-full overflow-x-auto rounded-full border border-[var(--line)] bg-[var(--surface)] px-[18px] py-2.5 font-mono text-[12.5px] font-medium tracking-[0.03em] whitespace-nowrap text-[var(--muted)]">
        {HOW_IT_WORKS_CONTENT.pipelineLabel}
      </p>
    </section>
  );
}
