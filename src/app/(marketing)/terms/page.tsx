import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Scale } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";

export const metadata: Metadata = {
  title: "Terms of Service | OrbitAI",
  description:
    "Terms governing use of OrbitAI's custom Hinglish real estate AI calling system, including TRAI calling windows, DND opt-out handling, and safety limits.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#202310]">
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-6 py-6 sm:px-8 lg:px-10">
        <Link href="/" aria-label="OrbitAI Home">
          <OrbitLogo surface="light" size="md" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-white px-4 py-2 text-sm font-medium text-[#202310] transition hover:border-[#202310]/30"
        >
          <ArrowLeft className="h-4 w-4" />
          Back home
        </Link>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-6 pb-24 pt-10 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-[#FCE9DF] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#202310]">
            <Scale className="h-3.5 w-3.5 text-[#F45B2A]" />
            Legal &middot; Terms
          </div>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#202310] sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-[#73756D]">Last updated: December 31, 2026</p>

          <div className="mt-10 space-y-8 rounded-2xl border border-[#E5E3DB] bg-white p-7 text-[15px] leading-[1.7] text-[#202310]/85 sm:p-10">
            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                1. Scope of deployment
              </h2>
              <p className="mt-2.5">
                OrbitAI is built as a custom, single-company outbound AI calling deployment for residential real estate teams responding to opted-in ad form enquiries. It is not a public cold-calling dialer or bulk telemarketing platform.
              </p>
            </section>

            <section id="trai-compliance" className="scroll-mt-24">
              <h2 className="font-display text-xl font-bold text-[#202310]">
                2. TRAI calling window &amp; DND compliance
              </h2>
              <p className="mt-2.5">
                Automated outbound calls are restricted to the configured India calling window (<strong>09:00 &ndash; 20:45 IST</strong>). Leads arriving after hours are saved safely to the database and queued for the next morning window. Operators remain responsible for obtaining valid enquiry consent on Meta/Google Ads lead forms and honoring applicable TRAI/DND regulations and SIP carrier requirements.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                3. Safety limits &amp; AI disclosure
              </h2>
              <p className="mt-2.5">
                Calls include a hard 180-second safety cap, a 7-day duplicate call guard, and immediate opt-out detection. The voice agent is configured to introduce itself transparently as an AI assistant calling on behalf of the property team regarding the submitted enquiry.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                4. Acceptable use &amp; availability
              </h2>
              <p className="mt-2.5">
                Voice latency, STT/LLM accuracy, and SIP call delivery depend on upstream providers (LiveKit, Sarvam, OpenAI, and your telephony trunk). Pricing, availability, and project details quoted during calls should be configured accurately in the Property Data dashboard.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                5. Contact
              </h2>
              <p className="mt-2.5">
                Questions about these terms or compliance configuration can be sent to{" "}
                <a
                  href="mailto:hello@orbitai.sultanx.dev"
                  className="font-semibold text-[#F45B2A] underline underline-offset-4"
                >
                  hello@orbitai.sultanx.dev
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
