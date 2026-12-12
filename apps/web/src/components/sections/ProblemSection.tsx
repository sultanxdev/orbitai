import { PROBLEM_CONTENT } from "@/data/landing-content";
import { Eyebrow, RevealBlock, SectionHeading, SectionLead } from "./SectionFrame";

export function ProblemSection() {
  return (
    <section className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16">
      <Eyebrow>{PROBLEM_CONTENT.eyebrow}</Eyebrow>
      <SectionHeading>{PROBLEM_CONTENT.title}</SectionHeading>
      <SectionLead>{PROBLEM_CONTENT.lead}</SectionLead>

      <RevealBlock className="mt-12 grid grid-cols-3 gap-px overflow-hidden rounded-[14px] border border-[var(--line)] bg-[var(--line)] max-[960px]:grid-cols-1">
        {PROBLEM_CONTENT.items.map((item) => (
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

      <p className="mt-8 mb-0 max-w-[640px] text-[1.05rem] font-medium">
        {PROBLEM_CONTENT.closing}
      </p>
    </section>
  );
}
