import { ArrowRight, Clock, MessageSquareText, ShieldCheck, Sparkles } from "lucide-react";
import { OrbitMark } from "@/components/brand/OrbitLogo";

const PILLARS = [
  {
    icon: Clock,
    title: "Built for speed",
    desc: "Saves every ad form enquiry first, then places a callback while the buyer still remembers clicking.",
  },
  {
    icon: MessageSquareText,
    title: "Natural Hinglish",
    desc: "Speaks concisely in everyday Indian Hinglish, answering strictly from verified project facts.",
  },
  {
    icon: ShieldCheck,
    title: "TRAI-aware by design",
    desc: "Dials only inside 09:00–20:45 IST, discloses recording upfront, and stops immediately on opt-out.",
  },
  {
    icon: Sparkles,
    title: "Zero SaaS bloat",
    desc: "Custom single-team deployment on your own keys and database—expandable later when you scale.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="relative scroll-mt-24 bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: Story & Mission */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-3 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#73756D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F45B2A]" />
              About OrbitAI
            </div>

            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.035em] text-[#202310] sm:text-4xl">
              A smarter first response for real estate teams<span className="text-[#F45B2A]">.</span>
            </h2>

            <p className="mt-4 text-[14.5px] leading-[1.7] text-[#73756D] sm:text-[15px]">
              Most Meta and Google Ads property leads go cold simply because nobody calls back in time. Sales teams spend hours chasing stale numbers instead of talking to serious buyers.
            </p>
            <p className="mt-3 text-[14.5px] leading-[1.7] text-[#73756D] sm:text-[15px]">
              OrbitAI was built to solve that first 30 seconds for one residential developer, broker, or project sales team—combining real-time Hinglish voice AI, WhatsApp brochure delivery, and clean lead scoring without bloated multi-tenant SaaS complexity.
            </p>

            {/* Compact Builder Signature Row */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E3DB] bg-white px-4 py-3.5">
              <div className="flex items-center gap-3">
                <OrbitMark className="h-9 w-9 rounded-lg" />
                <div>
                  <div className="font-display text-sm font-bold text-[#202310]">
                    Built by Sultan Alam
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#73756D]">
                    Full-Stack &amp; Voice AI Engineer &middot; India
                  </div>
                </div>
              </div>
              <a
                href="mailto:hello@orbitai.sultanx.dev?subject=About%20OrbitAI"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F45B2A] transition hover:text-[#202310]"
              >
                Say hello
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right: Balanced 2x2 Pillar Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#202310]/20"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE9DF] text-[#F45B2A]">
                    <pillar.icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="mt-4 font-display text-[16px] font-bold tracking-[-0.015em] text-[#202310]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#73756D]">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
