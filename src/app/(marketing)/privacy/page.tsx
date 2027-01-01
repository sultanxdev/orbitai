import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";

export const metadata: Metadata = {
  title: "Privacy Policy | OrbitAI",
  description:
    "How OrbitAI collects, stores, protects, and deletes residential real estate lead enquiry data from Meta Lead Ads, Google Ads forms, and voice calls.",
};

export default function PrivacyPage() {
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
            <ShieldCheck className="h-3.5 w-3.5 text-[#F45B2A]" />
            Legal &middot; Privacy
          </div>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-[-0.03em] text-[#202310] sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[#73756D]">Last updated: December 31, 2026</p>

          <div className="mt-10 space-y-8 rounded-2xl border border-[#E5E3DB] bg-white p-7 text-[15px] leading-[1.7] text-[#202310]/85 sm:p-10">
            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                1. Information we process
              </h2>
              <p className="mt-2.5">
                OrbitAI processes property enquiry data submitted voluntarily through Meta Lead Ads, Google Ads Lead Forms, or your website form. This typically includes name, phone number, budget preference, configuration interest (such as 2BHK or 3BHK), and call qualification metadata.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                2. How call data is used
              </h2>
              <p className="mt-2.5">
                Submitted numbers are used solely to place a follow-up AI qualification call on behalf of the real estate team running the advertisement, score buyer intent (<code>HOT</code>, <code>WARM</code>, or <code>COLD</code>), coordinate site visits, and optionally send a Digital Property Kit link requested during the call via DLT SMS or email. We do not sell, rent, or broker lead contact data to third parties.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                3. Recordings &amp; transcripts
              </h2>
              <p className="mt-2.5">
                Call transcripts and summaries are stored in your private PostgreSQL database for owner review. Audio-only call recordings (<code>.ogg</code>) are disabled by default and stored in private object storage only when explicitly enabled by the workspace owner. Public marketing pages never display buyer names, phone numbers, or transcripts.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold text-[#202310]">
                4. Infrastructure &amp; security
              </h2>
              <p className="mt-2.5">
                Live voice media is transmitted over encrypted WebRTC/SIP connections (LiveKit Cloud during testing or self-hosted LiveKit on your VPS in production). API webhooks verify signatures before processing, and dashboard access requires authenticated owner sessions.
              </p>
            </section>

            <section id="opt-out" className="scroll-mt-24">
              <h2 className="font-display text-xl font-bold text-[#202310]">
                5. Opt-out &amp; data deletion
              </h2>
              <p className="mt-2.5">
                Enquirers can opt out during any call simply by saying &ldquo;do not call&rdquo; or &ldquo;not interested.&rdquo; Opted-out numbers are marked immediately and skipped on future automated triggers. To request removal of stored lead records or recordings, email{" "}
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
