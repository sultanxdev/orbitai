"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { OrbitMark } from "@/components/brand/OrbitLogo";

const SESSION_KEY = "orbitai_preloader_seen";

export function OrbitPreloader() {
  const pathname = usePathname();
  const isDarkRoute = pathname.startsWith("/dashboard");
  const [phase, setPhase] = useState<"visible" | "leaving" | "done">("visible");

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setPhase("done");
      return;
    }

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") {
        setPhase("done");
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors in strict privacy browsers
    }

    const leaveTimer = window.setTimeout(() => setPhase("leaving"), 820);
    const doneTimer = window.setTimeout(() => setPhase("done"), 1220);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isDarkRoute ? "bg-[#06090f] text-white" : "bg-[#F7F6F2] text-[#202310]"
      } ${phase === "leaving" ? "pointer-events-none scale-[1.02] opacity-0" : "opacity-100"}`}
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Outer static subtle ring */}
        <span
          className={`absolute inset-0 rounded-full border ${
            isDarkRoute ? "border-white/10" : "border-[#E5E3DB]"
          }`}
        />
        {/* Smooth orbiting orange indicator */}
        <span className="orbit-ring-spin absolute inset-0">
          <span className="absolute left-1/2 top-[-3px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#F45B2A] shadow-[0_0_12px_rgba(244,91,42,0.75)]" />
        </span>

        <OrbitMark className="h-12 w-12 rounded-2xl shadow-lg" bordered={isDarkRoute} />
      </div>

      <div className="mt-5 font-display text-lg font-extrabold tracking-[-0.03em]">
        Orbit<span className="text-[#F45B2A]">AI</span>
      </div>

      <div
        className={`mt-4 h-[2px] w-36 overflow-hidden rounded-full ${
          isDarkRoute ? "bg-white/10" : "bg-[#E5E3DB]"
        }`}
      >
        <div className="orbit-progress-bar h-full rounded-full bg-[#F45B2A]" />
      </div>
    </div>
  );
}
