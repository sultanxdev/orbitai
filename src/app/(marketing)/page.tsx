import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CreditCard,
  Flame,
  MailCheck,
  Phone,
  ShieldCheck,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
            <Phone className="h-4 w-4" />
          </span>
          Orbit AI
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/demo" className="text-slate-300 hover:text-white">
            Live Demo
          </Link>
          <Link href="/login" className="text-slate-300 hover:text-white">
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-emerald-500 px-3.5 py-1.5 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Get Started
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Flame className="h-3.5 w-3.5" />
            Real Estate Hinglish Voice AI
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Call Every Meta Lead Ad in Natural Hinglish Within 30 Seconds
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">
            Orbit AI dials fresh property enquiries over LiveKit SIP, answers using your exact building and pricing data, scores hot leads automatically, sends WhatsApp brochures, and tracks usage per minute.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Try Live Browser Demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Open Owner Dashboard
            </Link>
          </div>
        </div>

        <section className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Phone,
              title: "Instant Meta Lead Calls",
              desc: "Webhook triggers LiveKit + Sarvam Hinglish call within 30s inside TRAI 9 AM–8:45 PM IST hours.",
            },
            {
              icon: BarChart3,
              title: "Hot Lead & Best Lead",
              desc: "Scores every buyer 0–100 from BHK, budget, intent, and site visit slot—highlights the best lead on top.",
            },
            {
              icon: ShieldCheck,
              title: "Better Auth + Resend",
              desc: "Google, GitHub, and email/password login with Resend transactional password reset and hot-lead alerts.",
            },
            {
              icon: CreditCard,
              title: "Dodo Usage Billing",
              desc: "Simple per-minute usage tracking powered by Dodo Payments metered events—no complex multi-tenant bloat.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <item.icon className="h-5 w-5 text-emerald-400" />
              <h2 className="mt-3 text-sm font-semibold text-white">{item.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>
            </div>
          ))}
        </section>

        <section className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <MailCheck className="h-5 w-5 text-sky-400" />
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Built on LiveKit Cloud Free + Neon PostgreSQL + Cloudflare Workers
                </h3>
                <p className="text-xs text-slate-400">
                  Single-repo Next.js 16.5 & Tailwind CSS 4 architecture—zero monorepo overhead.
                </p>
              </div>
            </div>
            <Link
              href="/signup"
              className="text-xs font-semibold text-emerald-400 hover:underline"
            >
              Create owner account →
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
