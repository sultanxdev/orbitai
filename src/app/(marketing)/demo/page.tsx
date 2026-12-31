import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  IndianRupee,
  MapPin,
  MessageSquareQuote,
  ShieldCheck,
} from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";
import { prisma } from "@/lib/db/prisma";
import { VoiceDemoClient } from "@/components/voice/VoiceDemoClient";

export const metadata: Metadata = {
  title: "Live Hinglish Voice Demo",
  description:
    "Test OrbitAI's Hinglish real estate AI calling agent directly in your browser. Hear live qualification, lead scoring, and WhatsApp brochure triggers.",
  alternates: {
    canonical: "/demo",
  },
};

export const dynamic = "force-dynamic";

const SAMPLE_PROMPTS = [
  "3 BHK ka price kya hai aur location kahaan hai?",
  "Self-use ke liye dekh raha hoon, budget 1.2 Cr hai.",
  "Saturday 4 PM site visit book kar do aur brochure WhatsApp bhej do.",
  "Main interested nahi hoon, please call mat karo.",
];

export default async function DemoPage() {
  let profile = null;
  try {
    profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });
  } catch {
    profile = null;
  }

  const project = {
    companyName: profile?.companyName || "Skyline Properties",
    projectName: profile?.projectName || "Emerald Enclave Phase 2",
    location: profile?.location || "Sohna Road, Gurgaon",
    priceRange: profile?.priceRange || "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
    brochureUrl: profile?.brochureUrl || "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
    mapsUrl: profile?.mapsUrl || "https://maps.google.com/?q=Sohna+Road+Gurgaon",
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#06090f] text-slate-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] saas-grid-bg [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-120px] h-[340px] w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]"
      />

      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#06090f]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="OrbitAI home">
              <OrbitLogo surface="dark" size="md" />
            </Link>
            <span className="hidden h-4 w-px bg-white/[0.1] sm:inline-block" />
            <Link
              href="/"
              className="hidden items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-white sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Home
            </Link>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/[0.2] hover:bg-white/[0.06]"
          >
            Owner Dashboard <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          </Link>
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Context Column */}
          <div className="space-y-4 lg:col-span-5">
            <div className="saas-card rounded-2xl p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Browser Sandbox
              </span>
              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400">
                <Building2 className="h-3.5 w-3.5 text-emerald-400" />
                {project.companyName}
              </div>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-white">
                {project.projectName}
              </h1>

              <div className="mt-4 space-y-2.5 border-t border-white/[0.06] pt-4 text-sm text-slate-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>{project.location}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{project.priceRange}</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-400">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Calls are capped at 180 seconds and strictly grounded to your saved property facts.</span>
                </div>
              </div>
            </div>

            <div className="saas-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <MessageSquareQuote className="h-3.5 w-3.5 text-emerald-400" />
                Try saying in Hinglish
              </div>
              <ul className="mt-3 space-y-2">
                {SAMPLE_PROMPTS.map((sample) => (
                  <li
                    key={sample}
                    className="rounded-xl border border-white/[0.06] bg-[#06090f]/70 px-3 py-2 text-xs leading-relaxed text-slate-300"
                  >
                    &ldquo;{sample}&rdquo;
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Voice Console Column */}
          <div className="lg:col-span-7">
            <VoiceDemoClient project={project} />
          </div>
        </div>
      </main>
    </div>
  );
}
