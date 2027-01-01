import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";
import { RequestAccessForm } from "@/components/marketing/RequestAccessForm";

export const metadata: Metadata = {
  title: "Request a Demo — OrbitAI",
  description:
    "Schedule a private demo or enterprise deployment of OrbitAI for your real estate sales team in India.",
};

const ONBOARDING_STEPS = [
  {
    step: "01",
    title: "Discovery & campaign review",
    desc: "We review your active projects, monthly Meta / Google Lead Ad volume, and preferred languages.",
  },
  {
    step: "02",
    title: "Isolated workspace setup",
    desc: "Dedicated workspace, project brochure & details, Meta Lead Form routing, and Indian business calling line.",
  },
  {
    step: "03",
    title: "Live test & rollout",
    desc: "Run test calls with your sales leads before enabling automated 30-second callbacks.",
  },
];

const ENTERPRISE_POINTS = [
  { icon: ShieldCheck, label: "Dedicated tenant & encrypted credentials" },
  { icon: Building2, label: "Multi-project routing from a single console" },
  { icon: Clock, label: "TRAI IST window & DPDP data controls built in" },
];

export default function RequestAccessPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F7F6F2] text-[#202310]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 editorial-dots opacity-55 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_20%,transparent_100%)]"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-[1120px] items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" aria-label="OrbitAI home">
          <OrbitLogo surface="light" size="md" />
        </Link>
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-1.5 text-xs font-medium text-[#73756D] transition hover:text-[#202310] sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E3DB] bg-white px-4 py-1.5 text-xs font-medium text-[#202310] transition hover:border-[#202310]/30"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to site
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1120px] px-5 pb-20 pt-6 sm:px-8 lg:pt-10">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Company Positioning & Onboarding Flow */}
          <div className="lg:col-span-5 lg:pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F45B2A]/25 bg-[#FCE9DF] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F45B2A]">
              Enterprise Onboarding
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#202310] sm:text-[40px]">
              Book a private demo with OrbitAI<span className="text-[#F45B2A]">.</span>
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#73756D]">
              Access is provisioned per organization. Share your team&apos;s lead volume and active projects, and our onboarding team will tailor a deployment for your sales pipeline.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#E5E3DB] pt-7">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#73756D]">
                What happens next
              </div>
              {ONBOARDING_STEPS.map((item) => (
                <div key={item.step} className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#202310] font-mono text-[10px] font-semibold text-[#F7F6F2]">
                    {item.step}
                  </span>
                  <div>
                    <div className="font-display text-sm font-bold text-[#202310]">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#73756D]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-2.5 border-t border-[#E5E3DB] pt-6">
              {ENTERPRISE_POINTS.map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 text-xs font-medium text-[#202310]/85">
                  <item.icon className="h-4 w-4 shrink-0 text-[#202310]" />
                  <span>{item.label}</span>
                </div>
              ))}
              <div className="flex items-center gap-2.5 pt-1 text-xs text-[#73756D]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#202310]/50" />
                <span>Typical response time: within 1 business day</span>
              </div>
            </div>
          </div>

          {/* Right: Demo Request Form Card */}
          <div className="lg:col-span-7">
            <RequestAccessForm />
          </div>
        </div>
      </main>
    </div>
  );
}
