"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Code2, Globe, Mail, Phone } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";

export function FooterSection() {
  const router = useRouter();
  const [name, setName] = useState("");

  const handleQuickDemo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    router.push(cleaned ? `/demo?caller=${encodeURIComponent(cleaned)}` : "/demo");
  };

  return (
    <footer className="relative bg-white py-10 text-[#202310] sm:py-12">
      {/* Unified 1200px outer container — pipe frame edges align EXACTLY with Navbar, Dashboard, Sections & CTA */}
      <div className="relative mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
        <div className="relative overflow-hidden rounded-2xl bg-white">
          {/* Refined Desktop Pipeline Frame flush inside the 1200px container */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1120 520"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            fill="none"
          >
            {/* Outer olive pipe stroke */}
            <path
              d="M 16 520 L 16 42 Q 16 20 38 20 L 210 20 Q 228 20 228 38 L 228 42 Q 228 58 244 58 L 626 58 Q 644 58 644 40 L 644 36 Q 644 18 662 18 L 728 18 Q 746 18 746 36 L 746 40 Q 746 58 764 58 L 1082 58 Q 1104 58 1104 80 L 1104 196 Q 1104 218 1082 218 L 1060 218 Q 1038 218 1038 240 Q 1038 262 1060 262 L 1082 262 Q 1104 262 1104 284 L 1104 432"
              stroke="#202310"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Glass interior fill */}
            <path
              d="M 16 520 L 16 42 Q 16 20 38 20 L 210 20 Q 228 20 228 38 L 228 42 Q 228 58 244 58 L 626 58 Q 644 58 644 40 L 644 36 Q 644 18 662 18 L 728 18 Q 746 18 746 36 L 746 40 Q 746 58 764 58 L 1082 58 Q 1104 58 1104 80 L 1104 196 Q 1104 218 1082 218 L 1060 218 Q 1038 218 1038 240 Q 1038 262 1060 262 L 1082 262 Q 1104 262 1104 284 L 1104 432"
              stroke="#F5F3EE"
              strokeWidth="10.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Orange flowing signal accent on the right pipeline */}
            <path
              d="M 920 58 L 1082 58 Q 1104 58 1104 80 L 1104 196 Q 1104 218 1082 218 L 1060 218 Q 1038 218 1038 240 Q 1038 262 1060 262 L 1082 262 Q 1104 262 1104 284 L 1104 422"
              stroke="#F45B2A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Mobile pipe accent rail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 52"
            preserveAspectRatio="xMidYMin slice"
            className="pointer-events-none block h-11 w-full lg:hidden"
            fill="none"
          >
            <path
              d="M -10 18 L 316 18 Q 338 18 338 36 Q 338 44 356 44 L 430 44"
              stroke="#202310"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M -10 18 L 316 18 Q 338 18 338 36 Q 338 44 356 44 L 430 44"
              stroke="#F5F3EE"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <path
              d="M -10 18 L 210 18"
              stroke="#F45B2A"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Bottom wavy warm accent band inside the container */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1120 88"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full sm:h-20"
            fill="none"
          >
            <path
              d="M 0 46 Q 300 78 620 34 T 1120 42 L 1120 88 L 0 88 Z"
              fill="#FCE9DF"
            />
            <path
              d="M 0 64 Q 340 28 690 60 T 1120 44 L 1120 88 L 0 88 Z"
              fill="#F45B2A"
              fillOpacity="0.18"
            />
          </svg>

          {/* Main Content Container cleanly inset inside the pipe frame */}
          <div className="relative z-20 px-4 pb-8 pt-6 sm:px-6 lg:px-14 lg:pb-10 lg:pt-24">
        {/* Top Row: Quick Demo Form */}
        <div className="flex flex-col gap-6 border-b border-[#E5E3DB] pb-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[#202310]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              All systems operational
            </div>
            <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#202310]">
              Test OrbitAI on your browser
            </h3>
            <p className="mt-1 text-sm text-[#73756D]">
              Enter your name to launch a 3-minute live Hinglish voice call — no signup needed.
            </p>
          </div>

          <form
            onSubmit={handleQuickDemo}
            className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (e.g. Rahul)"
              aria-label="Your name for demo call"
              className="w-full rounded-lg border-[1.5px] border-[#202310] bg-white px-4 py-2.5 text-sm text-[#202310] placeholder:text-[#73756D] outline-none shadow-[2px_2px_0_0_#202310] transition focus:border-[#F45B2A] focus:shadow-[2px_2px_0_0_#F45B2A] sm:w-64"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-[#202310] bg-[#202310] px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F7F6F2] shadow-[2px_2px_0_0_#F45B2A] transition hover:bg-[#F45B2A] hover:border-[#F45B2A] hover:shadow-[2px_2px_0_0_#202310]"
            >
              Launch Demo
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Real SaaS 5-Column Directory */}
        <div className="grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: Brand / About */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" aria-label="OrbitAI home">
              <OrbitLogo surface="light" size="md" />
            </Link>
            <p className="mt-3 max-w-xs text-[13px] leading-[1.65] text-[#73756D]">
              A smarter first response to every property enquiry. Custom Hinglish AI calling agent built for Meta &amp; Google Ads residential real estate teams in India.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <Link
                href="/demo"
                aria-label="Live Voice Demo"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] text-[#202310] transition hover:border-[#202310] hover:bg-[#202310] hover:text-white"
              >
                <Phone className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard"
                aria-label="Owner Dashboard"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] text-[#202310] transition hover:border-[#202310] hover:bg-[#202310] hover:text-white"
              >
                <Globe className="h-3.5 w-3.5" />
              </Link>
              <a
                href="mailto:hello@orbitai.sultanx.dev"
                aria-label="Email OrbitAI"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] text-[#202310] transition hover:border-[#202310] hover:bg-[#202310] hover:text-white"
              >
                <Mail className="h-3.5 w-3.5" />
              </a>
              <a
                href="#about"
                aria-label="Architecture"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] text-[#202310] transition hover:border-[#202310] hover:bg-[#202310] hover:text-white"
              >
                <Code2 className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Col 2: Product */}
          <div className="lg:col-span-2">
            <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#202310]">
              Product
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#73756D]">
              <li><a href="#capabilities" className="transition hover:text-[#202310]">Capabilities</a></li>
              <li><a href="#how-it-works" className="transition hover:text-[#202310]">How it works</a></li>
              <li><a href="#sample-call" className="transition hover:text-[#202310]">Sample call</a></li>
              <li><a href="#reliability" className="transition hover:text-[#202310]">Reliability</a></li>
              <li><a href="#faq" className="transition hover:text-[#202310]">FAQ</a></li>
            </ul>
          </div>

          {/* Col 3: Console */}
          <div className="lg:col-span-2">
            <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#202310]">
              Console
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#73756D]">
              <li><Link href="/demo" className="transition hover:text-[#202310]">Live Voice Demo</Link></li>
              <li><Link href="/dashboard" className="transition hover:text-[#202310]">Overview</Link></li>
              <li><Link href="/dashboard/leads" className="transition hover:text-[#202310]">Leads &amp; Calls</Link></li>
              <li><Link href="/dashboard/property" className="transition hover:text-[#202310]">Property Data</Link></li>
              <li><Link href="/dashboard/billing" className="transition hover:text-[#202310]">Usage &amp; Costs</Link></li>
            </ul>
          </div>

          {/* Col 4: Architecture & Compliance */}
          <div className="lg:col-span-2">
            <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#202310]">
              Platform
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#73756D]">
              <li><Link href="/api/health" className="transition hover:text-[#202310]">API Health</Link></li>
              <li><Link href="/llms.txt" className="transition hover:text-[#202310]">llms.txt (GEO)</Link></li>
              <li><Link href="/llms-full.txt" className="transition hover:text-[#202310]">Technical Ref</Link></li>
              <li><Link href="/login" className="transition hover:text-[#202310]">Owner Sign In</Link></li>
              <li><Link href="/signup" className="transition hover:text-[#202310]">Create Account</Link></li>
            </ul>
          </div>

          {/* Col 5: Calling Hours & Contact */}
          <div className="lg:col-span-2">
            <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#202310]">
              Operations
            </h4>
            <ul className="mt-3.5 space-y-2.5 text-[13px] text-[#73756D]">
              <li>
                <span className="block font-medium text-[#202310]">Calling Window</span>
                <span className="font-mono text-[11.5px]">09:00 – 20:45 IST</span>
              </li>
              <li>
                <span className="block font-medium text-[#202310]">After Hours</span>
                <span className="text-xs">Auto-queued for 09:00 IST</span>
              </li>
              <li>
                <span className="block font-medium text-[#202310]">Region</span>
                <span className="text-xs">India · en-IN / Hinglish</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#202310]/12 pt-5">
          <span className="font-mono text-[11px] text-[#202310]/85">
            © {new Date().getFullYear()} OrbitAI · Built for residential real estate teams
          </span>
          <div className="flex flex-wrap items-center gap-5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#202310]/75">
            <Link href="/robots.txt" className="hover:text-[#F45B2A]">
              Robots
            </Link>
            <Link href="/sitemap.xml" className="hover:text-[#F45B2A]">
              Sitemap
            </Link>
            <Link href="/llms.txt" className="hover:text-[#F45B2A]">
              LLMs
            </Link>
            <Link href="/api/health" className="hover:text-[#F45B2A]">
              Status
            </Link>
          </div>
        </div>
        </div>
        </div>
      </div>
    </footer>
  );
}
