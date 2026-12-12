import { PRODUCT_INTERFACE_CONTENT } from "@/data/landing-content";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Eyebrow, RevealBlock, SectionHeading } from "./SectionFrame";

const TONE_DOT_CLASS = {
  ok: "bg-[var(--ok-green)]",
  signal: "bg-[var(--or)]",
  muted: "bg-[var(--muted)]",
} as const;

export function ProductInterfaceSection() {
  return (
    <section className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16">
      <Eyebrow>{PRODUCT_INTERFACE_CONTENT.eyebrow}</Eyebrow>
      <SectionHeading>{PRODUCT_INTERFACE_CONTENT.title}</SectionHeading>

      <RevealBlock className="mt-12 grid grid-cols-[1.2fr_1fr_1fr] gap-4 max-[960px]:grid-cols-1">
        {PRODUCT_INTERFACE_CONTENT.cards.map((card) => (
          <Card
            key={card.title}
            className="flex flex-col p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[rgba(255,90,31,0.55)]"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-[0.98rem] leading-[1.25] font-semibold tracking-[-0.015em]">
                {card.title}
              </h3>
              <Badge variant="pill">{card.badge}</Badge>
            </div>
            <p className="mt-2 mb-4 text-[13.5px] text-[var(--muted)]">
              {card.description}
            </p>
            <div>
              {card.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 rounded-[6px] border-t border-[var(--line)] px-1.5 py-2.5 text-[13.5px] tabular-nums transition-colors duration-150 hover:bg-[var(--pill)]"
                >
                  <span>{row.label}</span>
                  <em className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pill)] px-[9px] py-1 font-mono text-[10.5px] font-medium not-italic whitespace-nowrap">
                    {row.tone && (
                      <i
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          TONE_DOT_CLASS[row.tone]
                        )}
                      />
                    )}
                    {row.status}
                  </em>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </RevealBlock>

      <p className="mt-4 mb-0 text-[12.5px] text-[var(--muted)]">
        {PRODUCT_INTERFACE_CONTENT.note}
      </p>
    </section>
  );
}
