import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  HardDrive,
  KeyRound,
  Mail,
  Wrench,
} from "lucide-react";

const SETUP_STEPS = [
  {
    n: "01",
    title: "Connect ad webhooks",
    desc: "Link Meta Lead Ads, Google Ads forms, or your website form to /api/webhooks/leads.",
  },
  {
    n: "02",
    title: "Load verified project facts",
    desc: "Add project name, BHK prices, location pin, and WhatsApp brochure PDF in the dashboard.",
  },
  {
    n: "03",
    title: "Attach SIP & AI keys",
    desc: "Plug in your India SIP DID number, Sarvam/OpenAI keys, and LiveKit Cloud or VPS URL.",
  },
  {
    n: "04",
    title: "Test & go live",
    desc: "Verify Hinglish call quality in browser /demo, then enable live 30-second callbacks.",
  },
];

const COST_BREAKDOWN = [
  {
    item: "Voice AI (STT + LLM + TTS)",
    detail: "Sarvam saaras:v3 · gpt-4o-mini / sarvam-105b · bulbul:v3",
    cost: "₹2.5 – ₹5 / min",
  },
  {
    item: "India SIP / Telephony Trunk",
    detail: "Outbound carrier minutes + local DID number rental",
    cost: "₹0.6 – ₹1.2 / min",
  },
  {
    item: "LiveKit Media Server",
    detail: "Cloud free tier for testing · dedicated VPS for production",
    cost: "₹0 – ₹2,500 / mo",
  },
  {
    item: "Database, Hosting & Extras",
    detail: "Neon PostgreSQL, app hosting, optional R2 recordings & Redis",
    cost: "₹0 – ₹3,000 / mo",
  },
];

export function SetupAndCostsSection() {
  return (
    <section id="setup-costs" className="relative scroll-mt-24 bg-[#F7F6F2]">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 sm:py-24 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#73756D]">
              07 // Setup &amp; Running Costs
            </div>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold tracking-[-0.035em] text-[#202310] sm:text-4xl">
              Clear setup. Direct provider costs<span className="text-[#F45B2A]">.</span>
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#73756D] sm:text-[15.5px]">
              Built as a custom deployment for your team—you pay AI, telephony, and server providers directly with zero hidden markup.
            </p>
          </div>
          <div className="shrink-0 rounded-full border border-[#E5E3DB] bg-white px-4 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#202310]">
            Go-live in ~3–5 days
          </div>
        </div>

        {/* Full-Coverage 12-Column Bento Grid (zero empty space) */}
        <div className="mt-10 grid gap-4 md:grid-cols-12">
          {/* Row 1 Left (5 cols): How we set it up for you */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 sm:p-7 md:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#F45B2A]">
                  Onboarding
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
                  <Wrench className="h-4 w-4" />
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-[#202310]">
                How we set it up for you
              </h3>

              <ol className="mt-5 space-y-3.5">
                {SETUP_STEPS.map((step) => (
                  <li key={step.n} className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 rounded-md bg-[#F7F6F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F45B2A]">
                      {step.n}
                    </span>
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#202310]">
                        {step.title}
                      </div>
                      <p className="mt-0.5 text-[12.5px] leading-snug text-[#73756D]">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 font-mono text-[10.5px] text-[#73756D]">
              One-time setup fee scoped to your ads, scripts &amp; SIP trunk.
            </div>
          </div>

          {/* Row 1 Right (7 cols, bold dark olive anchor): Estimated Running Costs */}
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#202310] bg-[#202310] p-6 text-[#F7F6F2] sm:p-7 md:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#F45B2A]/20 blur-3xl"
            />
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FCE9DF]">
                  Estimated Running Costs (INR)
                </span>
                <span className="rounded-full bg-[#F45B2A] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                  Direct bills
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-white">
                What you pay providers directly
              </h3>

              <div className="mt-5 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.04]">
                {COST_BREAKDOWN.map((row) => (
                  <div
                    key={row.item}
                    className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-white">
                        {row.item}
                      </div>
                      <div className="truncate text-[11.5px] text-[#E5E3DB]/65">
                        {row.detail}
                      </div>
                    </div>
                    <div className="shrink-0 font-mono text-[12px] font-semibold tabular-nums text-[#FCE9DF]">
                      {row.cost}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom practical monthly budget examples */}
            <div className="relative z-10 mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[
                { label: "Testing (~100 calls)", value: "₹500 – ₹1,200" },
                { label: "Active (~500 calls)", value: "₹3,500 – ₹6,500" },
                { label: "High (~1,500 calls)", value: "₹9,000 – ₹16,000" },
              ].map((est, i) => (
                <div
                  key={est.label}
                  className={`rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 ${
                    i === 2 ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#E5E3DB]/65">
                    {est.label}
                  </div>
                  <div className="mt-1 font-mono text-[12.5px] font-semibold tabular-nums text-white">
                    {est.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Row 2 Card 1 (4 cols): LLM & Voice AI Costs */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 md:col-span-4">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
                <Cpu className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold text-[#202310]">
                LLM &amp; Voice AI Bills
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#73756D]">
                Silero VAD runs locally for free. You only pay for actual speech seconds processed by Sarvam STT/TTS and tokens used by gpt-4o-mini (with sarvam-105b failover).
              </p>
            </div>
            <div className="mt-5 rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#202310]">
              Avg 2-min call: ~₹6 – ₹10 AI cost
            </div>
          </div>

          {/* Row 2 Card 2 (4 cols): Infra, Recording & Safety */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 md:col-span-4">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#FCE9DF] text-[#F45B2A]">
                <HardDrive className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold text-[#202310]">
                Infra &amp; Other Expenses
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#73756D]">
                Factor in your domain name, WhatsApp Cloud API utility templates (~₹0.12–₹0.80/msg in India), optional R2/S3 storage for .ogg call audio, and DLT/SIP KYC if required.
              </p>
            </div>
            <div className="mt-5 rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] px-3.5 py-2.5 font-mono text-[11px] font-semibold text-[#202310]">
              Audio recording is off by default (₹0)
            </div>
          </div>

          {/* Row 2 Card 3 (4 cols): Full Ownership + Request Setup */}
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E5E3DB] bg-white p-6 md:col-span-4">
            <div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#202310] text-[#F7F6F2]">
                <KeyRound className="h-4 w-4" />
              </span>
              <h3 className="mt-4 font-display text-[16px] font-bold text-[#202310]">
                100% Your Accounts &amp; Data
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#73756D]">
                Everything deploys on your own API keys, database, phone number, and VPS. OrbitAI tracks estimated spend locally with no payment gateway or lock-in.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href="mailto:hello@orbitai.sultanx.dev?subject=OrbitAI%20Custom%20Setup"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#202310] px-4 py-2 text-[12px] font-semibold text-[#F7F6F2] transition hover:bg-[#313519]"
              >
                <Mail className="h-3.5 w-3.5 text-[#F45B2A]" />
                Request Setup
              </a>
              <Link
                href="/demo"
                className="inline-flex items-center justify-center gap-1 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-4 py-2 text-[12px] font-semibold text-[#202310] transition hover:border-[#202310]/30"
              >
                Demo
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.1em] text-[#73756D]">
          All INR figures are indicative estimates based on typical 2-minute calls and standard provider rates.
        </p>
      </div>
    </section>
  );
}
