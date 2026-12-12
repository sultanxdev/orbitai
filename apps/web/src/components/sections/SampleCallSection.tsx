import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { SAMPLE_CALL_CONTENT } from "@/data/landing-content";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eyebrow, RevealBlock, SectionHeading } from "./SectionFrame";

type LeadFieldKey = (typeof SAMPLE_CALL_CONTENT.leadFields)[number]["key"];
type LeadDataMap = Partial<Record<LeadFieldKey, string>>;

export function SampleCallSection() {
  const defaultScenario = SAMPLE_CALL_CONTENT.scenarios[0];
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(
    defaultScenario?.messages.length ?? 0
  );
  const [leadData, setLeadData] = useState<LeadDataMap>(() => {
    const initial: LeadDataMap = {};
    if (defaultScenario) {
      for (const msg of defaultScenario.messages) {
        if (msg.updates) Object.assign(initial, msg.updates);
      }
    }
    return initial;
  });
  const [pulsingFields, setPulsingFields] = useState<Set<LeadFieldKey>>(new Set());
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const playScenario = useCallback(
    (index: number) => {
      clearTimers();
      setScenarioIndex(index);
      const scenario = SAMPLE_CALL_CONTENT.scenarios[index];
      if (!scenario) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        const finalData: LeadDataMap = {};
        for (const m of scenario.messages) {
          if (m.updates) Object.assign(finalData, m.updates);
        }
        setVisibleCount(scenario.messages.length);
        setLeadData(finalData);
        setPulsingFields(new Set());
        return;
      }

      setVisibleCount(0);
      setLeadData({});
      setPulsingFields(new Set());

      scenario.messages.forEach((msg, idx) => {
        const t = window.setTimeout(() => {
          setVisibleCount(idx + 1);
          if (msg.updates) {
            const updatedKeys = Object.keys(msg.updates) as LeadFieldKey[];
            setLeadData((prev) => ({ ...prev, ...msg.updates }));
            setPulsingFields((prev) => {
              const next = new Set(prev);
              updatedKeys.forEach((k) => next.add(k));
              return next;
            });
            const clearPulse = window.setTimeout(() => {
              setPulsingFields((prev) => {
                const next = new Set(prev);
                updatedKeys.forEach((k) => next.delete(k));
                return next;
              });
            }, 750);
            timersRef.current.push(clearPulse);
          }
        }, 220 + idx * 700);
        timersRef.current.push(t);
      });
    },
    [clearTimers]
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const currentScenario =
    SAMPLE_CALL_CONTENT.scenarios[scenarioIndex] ?? defaultScenario;

  if (!currentScenario) return null;

  return (
    <section
      id="sample-call"
      className="swiss-frame px-10 py-[88px] max-[960px]:px-6 max-[960px]:py-16"
    >
      <Eyebrow>{SAMPLE_CALL_CONTENT.eyebrow}</Eyebrow>
      <SectionHeading>{SAMPLE_CALL_CONTENT.title}</SectionHeading>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={currentScenario.id}
          onValueChange={(val) => {
            const idx = SAMPLE_CALL_CONTENT.scenarios.findIndex(
              (s) => s.id === val
            );
            if (idx !== -1) playScenario(idx);
          }}
        >
          <TabsList aria-label="Sample call scenarios">
            {SAMPLE_CALL_CONTENT.scenarios.map((sc) => (
              <TabsTrigger key={sc.id} value={sc.id}>
                {sc.tabLabel}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <button
          type="button"
          onClick={() => playScenario(scenarioIndex)}
          className="inline-flex cursor-pointer items-center gap-[7px] rounded-[10px] border border-[var(--line)] bg-[var(--surface)] px-[15px] py-[9px] font-mono text-[12px] leading-none font-medium tracking-[0.04em] text-[var(--ink)] uppercase transition-colors duration-200 hover:border-[var(--or)] hover:text-[var(--or)]"
        >
          <RotateCcw className="size-[13px]" aria-hidden="true" />
          Replay demo
        </button>
      </div>

      <RevealBlock className="mt-5 grid grid-cols-[1.15fr_0.85fr] items-stretch gap-5 max-[960px]:grid-cols-1">
        {/* Simulated Voice Call Transcript Card */}
        <Card className="flex flex-col overflow-hidden p-0 shadow-[0_24px_60px_-30px_rgba(40,41,20,0.25)]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-tint)] px-[18px] py-3.5 text-[13.5px] font-semibold">
            <span>{currentScenario.title}</span>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.04em] text-[var(--muted)] uppercase">
              <span
                className="inline-flex h-3.5 items-center gap-0.5"
                aria-hidden="true"
              >
                {[0, 0.15, 0.3, 0.45, 0.2].map((delay, idx) => (
                  <i
                    key={idx}
                    style={{ animationDelay: `${delay}s` }}
                    className="wave-bar block h-full w-0.5 rounded-[1px] bg-[var(--or)]"
                  />
                ))}
              </span>
              Simulated voice call
            </span>
          </div>

          <div
            aria-live="polite"
            className="flex grow flex-col gap-3 p-5"
          >
            {currentScenario.messages.map((msg, idx) => {
              const shown = idx < visibleCount;
              return (
                <div
                  key={`${currentScenario.id}-${idx}`}
                  className={cn(
                    "max-w-[88%] rounded-[12px] px-3.5 py-[11px] text-[14px] leading-[1.48] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    msg.isBuyer
                      ? "self-end bg-[var(--ink)] text-[var(--on-ink)]"
                      : "self-start bg-[var(--bg)] text-[var(--ink)]",
                    !shown && "translate-y-2 opacity-0"
                  )}
                >
                  <b
                    className={cn(
                      "mb-1 block font-mono text-[10px] font-semibold tracking-[0.06em]",
                      msg.isBuyer
                        ? "text-[rgba(242,242,242,0.65)]"
                        : "text-[var(--muted)]"
                    )}
                  >
                    {msg.speaker}
                  </b>
                  {msg.text}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Live-Updating Lead Context Card */}
        <Card className="flex flex-col overflow-hidden p-0 shadow-[0_24px_60px_-30px_rgba(40,41,20,0.18)]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-tint)] px-[18px] py-3.5 text-[13.5px] font-semibold">
            <span>{SAMPLE_CALL_CONTENT.leadPanelTitle}</span>
            <Badge variant="tag">{SAMPLE_CALL_CONTENT.leadPanelTag}</Badge>
          </div>

          <div className="flex grow flex-col px-[22px] pt-[18px] pb-[22px]">
            <dl className="m-0 grid">
              {SAMPLE_CALL_CONTENT.leadFields.map((field) => {
                const value = leadData[field.key];
                const isPulsing = pulsingFields.has(field.key);
                return (
                  <div
                    key={field.key}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-[6px] border-b border-[var(--line)] px-2 py-[13px] text-[14.5px] transition-colors duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] first:border-t",
                      isPulsing && "bg-[var(--or-soft)]"
                    )}
                  >
                    <dt className="text-[13.5px] text-[var(--muted)]">
                      {field.label}
                    </dt>
                    <dd
                      className={cn(
                        "m-0 text-right tabular-nums",
                        value
                          ? "font-semibold"
                          : "font-mono text-[12px] font-normal text-[var(--muted)]"
                      )}
                    >
                      {value ?? "Listening…"}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-auto mb-0 pt-4 text-[12.5px] text-[var(--muted)]">
              {SAMPLE_CALL_CONTENT.disclaimer}
            </p>
          </div>
        </Card>
      </RevealBlock>
    </section>
  );
}
