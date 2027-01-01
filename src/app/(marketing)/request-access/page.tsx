import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";
import { RequestAccessForm } from "@/components/marketing/RequestAccessForm";

export const metadata: Metadata = {
  title: "Request Access — OrbitAI",
  description:
    "Request a private demo or custom Hinglish AI calling agent deployment for your real estate team in India.",
};

export default function RequestAccessPage() {
  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#202310]">
      <header className="mx-auto flex w-full max-w-[960px] items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" aria-label="OrbitAI home">
          <OrbitLogo surface="light" size="md" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DB] bg-white px-4 py-1.5 text-xs font-medium text-[#202310] transition hover:border-[#202310]/30"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to site
        </Link>
      </header>

      <main className="mx-auto w-full max-w-[760px] px-5 pb-20 pt-4 sm:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F45B2A]/25 bg-[#FCE9DF] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F45B2A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private Access · Custom Deployment
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#202310] sm:text-4xl">
            Request your custom OrbitAI setup<span className="text-[#F45B2A]">.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#73756D]">
            Public signup is disabled. Fill in your details below and Sultan Alam will connect via email or WhatsApp to tailor the calling agent for your projects and Meta Ads.
          </p>
        </div>

        <div className="mt-8">
          <RequestAccessForm />
        </div>
      </main>
    </div>
  );
}
