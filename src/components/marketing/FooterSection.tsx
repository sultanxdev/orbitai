import Link from "next/link";
import {
  FileText,
  LayoutDashboard,
  Phone,
  Scale,
  Send,
  ShieldCheck,
} from "lucide-react";
import { OrbitMark } from "@/components/brand/OrbitLogo";

export function FooterSection() {
  return (
    <footer className="relative overflow-hidden bg-[#F7F6F2] pt-8 text-[#202310]">
      {/* Back River Layer 1 (full-bleed, seamlessly looping horizontally) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[175px] overflow-hidden sm:h-[210px] lg:h-[248px]"
      >
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="orbit-river-slow absolute bottom-0 left-0 h-full w-[200%] max-w-none"
          fill="none"
        >
          <path
            d="M 0 88 C 120 50, 240 50, 360 88 C 480 126, 600 126, 720 88 C 840 50, 960 50, 1080 88 C 1200 126, 1320 126, 1440 88 L 1440 240 L 0 240 Z"
            fill="#FCE9DF"
          />
          <path
            d="M 0 104 C 120 68, 240 68, 360 104 C 480 140, 600 140, 720 104 C 840 68, 960 68, 1080 104 C 1200 140, 1320 140, 1440 104"
            stroke="#F45B2A"
            strokeOpacity="0.16"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="orbit-river-mid absolute bottom-0 left-0 h-full w-[200%] max-w-none"
          fill="none"
        >
          <path
            d="M 0 124 C 120 156, 240 156, 360 124 C 480 92, 600 92, 720 124 C 840 156, 960 156, 1080 124 C 1200 92, 1320 92, 1440 124 L 1440 240 L 0 240 Z"
            fill="#F45B2A"
            fillOpacity="0.12"
          />
        </svg>
      </div>

      {/* Front Translucent River Overlay (sits IN FRONT of bottom ~40% of Orbitai so text feels submerged in river) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[62px] overflow-hidden sm:h-[78px] lg:h-[94px]"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="orbit-river-front absolute bottom-0 left-0 h-full w-[200%] max-w-none"
          fill="none"
        >
          <path
            d="M 0 38 C 120 14, 240 14, 360 38 C 480 62, 600 62, 720 38 C 840 14, 960 14, 1080 38 C 1200 62, 1320 62, 1440 38 L 1440 120 L 0 120 Z"
            fill="#FCE9DF"
            fillOpacity="0.46"
          />
          <path
            d="M 0 38 C 120 14, 240 14, 360 38 C 480 62, 600 62, 720 38 C 840 14, 960 14, 1080 38 C 1200 62, 1320 62, 1440 38"
            stroke="#FFFFFF"
            strokeOpacity="0.72"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M 0 72 C 120 94, 240 94, 360 72 C 480 50, 600 50, 720 72 C 840 94, 960 94, 1080 72 C 1200 50, 1320 50, 1440 72 L 1440 120 L 0 120 Z"
            fill="#F45B2A"
            fillOpacity="0.16"
          />
          <path
            d="M 0 72 C 120 94, 240 94, 360 72 C 480 50, 600 50, 720 72 C 840 94, 960 94, 1080 72 C 1200 50, 1320 50, 1440 72"
            stroke="#F45B2A"
            strokeOpacity="0.24"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Unified container aligned with navbar, hero & CTA */}
      <div className="relative mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
        <div className="relative">
          {/* Desktop Top Horizontal Pipe Rail with Animated Flowing Liquid */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1120 84"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[84px] w-full lg:block"
            fill="none"
          >
            <path
              d="M 64 84 L 64 38 Q 64 20 82 20 L 236 20 Q 254 20 254 38 Q 254 54 272 54 L 626 54 Q 644 54 644 36 Q 644 18 662 18 L 728 18 Q 746 18 746 36 Q 746 54 764 54 L 1038 54 Q 1056 54 1056 72 L 1056 84"
              stroke="#202310"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 64 84 L 64 38 Q 64 20 82 20 L 236 20 Q 254 20 254 38 Q 254 54 272 54 L 626 54 Q 644 54 644 36 Q 644 18 662 18 L 728 18 Q 746 18 746 36 Q 746 54 764 54 L 1038 54 Q 1056 54 1056 72 L 1056 84"
              stroke="#ECEAE3"
              strokeWidth="10.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* Animated flowing liquid pulses traveling along the pipe */}
            <path
              d="M 64 84 L 64 38 Q 64 20 82 20 L 236 20 Q 254 20 254 38 Q 254 54 272 54 L 626 54 Q 644 54 644 36 Q 644 18 662 18 L 728 18 Q 746 18 746 36 Q 746 54 764 54 L 1038 54 Q 1056 54 1056 72 L 1056 84"
              stroke="#F45B2A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="64 216"
              vectorEffect="non-scaling-stroke"
              className="orbit-pipe-pulse"
            />
            {/* Continuous orange stream entering the right bend */}
            <path
              d="M 940 54 L 1038 54 Q 1056 54 1056 72 L 1056 84"
              stroke="#F45B2A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Desktop Left Straight Vertical Pipe */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[154px] left-[5.7143%] top-[82px] z-10 hidden w-[15px] -translate-x-1/2 overflow-hidden border-x-[2.25px] border-[#202310] bg-[#ECEAE3] lg:flex lg:justify-center"
          >
            <div className="relative h-full w-[5px] overflow-hidden">
              {/* Seamless internal falling orange droplets */}
              <div
                className="orbit-vertical-drip absolute inset-x-0 -top-[96px] bottom-0 opacity-90"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, #F45B2A 0px, #F45B2A 18px, transparent 18px, transparent 96px)",
                }}
              />
            </div>
          </div>

          {/* Desktop Right Straight Vertical Pipe with Continuous Falling Stream */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[268px] left-[94.2857%] top-[82px] z-10 hidden w-[15px] -translate-x-1/2 overflow-hidden border-x-[2.25px] border-[#202310] bg-[#ECEAE3] lg:flex lg:justify-center"
          >
            <div className="relative h-full w-[5px] overflow-hidden bg-[#F45B2A]">
              <div
                className="orbit-vertical-drip absolute -top-[96px] bottom-0 inset-x-0 opacity-85"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(to bottom, #C8360F 0px, #C8360F 14px, transparent 14px, transparent 48px)",
                }}
              />
            </div>
          </div>

          {/* Mobile Top Pipe Rail with Flowing Pulse */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 52"
            preserveAspectRatio="xMidYMin slice"
            className="pointer-events-none relative z-10 block h-12 w-full lg:hidden"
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
              stroke="#ECEAE3"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <path
              d="M -10 18 L 316 18 Q 338 18 338 36 Q 338 44 356 44 L 430 44"
              stroke="#F45B2A"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray="48 160"
              className="orbit-pipe-pulse"
            />
          </svg>

          {/* Desktop Left Conical Flask + Live Dripping Drop & Surface Ripple */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 198"
            className="pointer-events-none absolute bottom-0 left-[5.7143%] z-30 hidden h-[190px] w-[96px] -translate-x-1/2 lg:block"
            fill="none"
          >
            {/* Falling viscous orange droplet dropping from pipe end into flask liquid */}
            <path
              d="M 50 38 C 50 38 44 47 44 51 A 6 6 0 1 0 56 51 C 56 47 50 38 50 38 Z"
              fill="#E54316"
              stroke="#202310"
              strokeWidth="1.8"
              className="orbit-drop-fall"
            />

            {/* Flask Glass Outline Back */}
            <path
              d="M37 88 L63 88 L63 115 L92 189 Q96 196 85 196 L15 196 Q4 196 8 189 L37 115 Z"
              fill="#F7F6F2"
              stroke="#202310"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Liquid inside conical flask */}
            <path
              d="M25 146 Q41 135 56 145 T77 143 L92 189 Q96 196 85 196 L15 196 Q4 196 8 189 Z"
              fill="#F45B2A"
              fillOpacity="0.9"
            />
            {/* Surface splash ripple when droplet hits */}
            <ellipse
              cx="50"
              cy="144"
              rx="16"
              ry="3.6"
              stroke="#FCE9DF"
              strokeWidth="2"
              className="orbit-drop-ripple"
            />
            {/* Rising bubble inside flask */}
            <circle cx="44" cy="176" r="2.6" fill="#FCE9DF" fillOpacity="0.8" className="orbit-bubble-rise" />
            {/* Flask Glass Stroke Front */}
            <path
              d="M37 88 L63 88 L63 115 L92 189 Q96 196 85 196 L15 196 Q4 196 8 189 L37 115 Z"
              stroke="#202310"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Flask Rim */}
            <rect
              x="31"
              y="80"
              width="38"
              height="9"
              rx="4.5"
              fill="#ECEAE3"
              stroke="#202310"
              strokeWidth="2.4"
            />
          </svg>

          {/* Desktop Right S-Bend + Pouring Round Flask with Flowing Liquid Animation */}
          <svg
            aria-hidden="true"
            viewBox="0 0 152 272"
            style={{ left: "calc(94.2857% - 104px)" }}
            className="pointer-events-none absolute bottom-0 z-30 hidden h-[272px] w-[152px] lg:block"
            fill="none"
          >
            {/* S-Bend Pipe */}
            <path
              d="M 104 0 L 104 28 Q 104 48 84 48 L 62 48 Q 40 48 40 70 Q 40 92 62 92 L 84 92 Q 104 92 104 112 L 104 156"
              stroke="#202310"
              strokeWidth="15"
              strokeLinecap="butt"
              strokeLinejoin="round"
            />
            <path
              d="M 104 0 L 104 28 Q 104 48 84 48 L 62 48 Q 40 48 40 70 Q 40 92 62 92 L 84 92 Q 104 92 104 112 L 104 162"
              stroke="#ECEAE3"
              strokeWidth="10.5"
              strokeLinecap="butt"
              strokeLinejoin="round"
            />
            <path
              d="M 104 0 L 104 28 Q 104 48 84 48 L 62 48 Q 40 48 40 70 Q 40 92 62 92 L 84 92 Q 104 92 104 112 L 104 172"
              stroke="#F45B2A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Animated dripping pulse along S-bend */}
            <path
              d="M 104 0 L 104 28 Q 104 48 84 48 L 62 48 Q 40 48 40 70 Q 40 92 62 92 L 84 92 Q 104 92 104 112 L 104 172"
              stroke="#C8360F"
              strokeWidth="4.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="18 70"
              className="orbit-sbend-drip"
            />

            {/* Floating droplets / bubbles */}
            <circle
              cx="38"
              cy="152"
              r="4.5"
              fill="#F7F6F2"
              stroke="#202310"
              strokeWidth="2.1"
              className="orbit-bubble-rise"
            />
            <circle
              cx="52"
              cy="170"
              r="3"
              fill="#F45B2A"
              stroke="#202310"
              strokeWidth="1.8"
              className="orbit-bubble-rise-delayed"
            />

            {/* Animated pouring stream flowing into the river */}
            <path
              d="M 48 194 Q 28 214 31 272"
              stroke="#F45B2A"
              strokeWidth="8.5"
              strokeOpacity="0.86"
              strokeLinecap="round"
            />
            <path
              d="M 48 194 Q 28 214 31 272"
              stroke="#C8360F"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray="12 30"
              className="orbit-spout-pour"
            />

            {/* Round Flask */}
            <circle
              cx="104"
              cy="224"
              r="46"
              fill="#F45B2A"
              fillOpacity="0.92"
              stroke="#202310"
              strokeWidth="2.5"
            />
            <rect
              x="88"
              y="156"
              width="32"
              height="24"
              fill="#ECEAE3"
              stroke="#202310"
              strokeWidth="2.3"
            />
            <rect
              x="80"
              y="148"
              width="48"
              height="10"
              rx="5"
              fill="#ECEAE3"
              stroke="#202310"
              strokeWidth="2.3"
            />
            <rect
              x="40"
              y="179"
              width="28"
              height="12"
              rx="4"
              transform="rotate(-38 54 185)"
              fill="#ECEAE3"
              stroke="#202310"
              strokeWidth="2.3"
            />
          </svg>

          {/* Mobile Right Pouring Flask */}
          <svg
            aria-hidden="true"
            viewBox="0 0 150 156"
            className="pointer-events-none absolute bottom-0 right-1 z-30 h-[96px] w-[92px] opacity-95 sm:h-[112px] sm:w-[108px] lg:hidden"
            fill="none"
          >
            <path
              d="M 44 82 Q 26 102 28 156"
              stroke="#F45B2A"
              strokeWidth="7.5"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
            <path
              d="M 44 82 Q 26 102 28 156"
              stroke="#C8360F"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="10 26"
              className="orbit-spout-pour"
            />
            <circle
              cx="96"
              cy="108"
              r="42"
              fill="#F45B2A"
              fillOpacity="0.9"
              stroke="#202310"
              strokeWidth="2.4"
            />
            <rect x="82" y="44" width="28" height="22" fill="#ECEAE3" stroke="#202310" strokeWidth="2.2" />
            <rect x="75" y="36" width="42" height="9" rx="4.5" fill="#ECEAE3" stroke="#202310" strokeWidth="2.2" />
            <rect
              x="38"
              y="67"
              width="24"
              height="11"
              rx="3.5"
              transform="rotate(-38 50 72)"
              fill="#ECEAE3"
              stroke="#202310"
              strokeWidth="2.2"
            />
          </svg>

          {/* 4-Column Footer Navigation sitting cleanly BETWEEN both flasks */}
          <div className="relative z-30 px-2 pt-8 sm:px-4 lg:px-36 lg:pt-28">
            <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-12 md:gap-8">
              <div className="sm:col-span-2 md:col-span-5">
                <Link href="/" className="inline-flex items-center gap-3.5">
                  <OrbitMark className="h-12 w-12 rounded-xl" />
                  <div>
                    <div className="font-display text-lg font-bold tracking-[-0.02em] text-[#202310]">
                      OrbitAI<span className="text-[#F45B2A]">.</span>
                    </div>
                    <div className="text-xs font-medium text-[#73756D]">
                      Hinglish Real Estate Voice AI
                    </div>
                  </div>
                </Link>
                <p className="mt-4 max-w-xs text-[14px] leading-[1.65] text-[#73756D]">
                  A smarter first response to every property enquiry. Calling Meta &amp; Google Ads leads automatically in 30 seconds.
                </p>
              </div>

              <div className="md:col-span-2">
                <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#73756D]">
                  Explore
                </h4>
                <ul className="mt-4 space-y-3 text-[14px] font-medium text-[#202310]">
                  <li>
                    <a href="#top" className="transition hover:text-[#F45B2A]">
                      Home
                    </a>
                  </li>
                  <li>
                    <a href="#capabilities" className="transition hover:text-[#F45B2A]">
                      Capabilities
                    </a>
                  </li>
                  <li>
                    <a href="#how-it-works" className="transition hover:text-[#F45B2A]">
                      How it works
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="transition hover:text-[#F45B2A]">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#73756D]">
                  Connect
                </h4>
                <ul className="mt-4 space-y-3 text-[14px] font-medium text-[#202310]">
                  <li>
                    <Link href="/demo" className="inline-flex items-center gap-2.5 transition hover:text-[#F45B2A]">
                      <Phone className="h-4 w-4 text-[#73756D]" />
                      Live Demo
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="inline-flex items-center gap-2.5 transition hover:text-[#F45B2A]">
                      <LayoutDashboard className="h-4 w-4 text-[#73756D]" />
                      Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/llms-full.txt" className="inline-flex items-center gap-2.5 transition hover:text-[#F45B2A]">
                      <FileText className="h-4 w-4 text-[#73756D]" />
                      Technical Ref
                    </Link>
                  </li>
                  <li>
                    <a
                      href="mailto:hello@orbitai.sultanx.dev"
                      className="inline-flex items-center gap-2.5 transition hover:text-[#F45B2A]"
                    >
                      <Send className="h-4 w-4 text-[#73756D]" />
                      Contact
                    </a>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-2">
                <h4 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#73756D]">
                  Legal
                </h4>
                <ul className="mt-4 space-y-3 text-[14px] font-medium text-[#202310]">
                  <li>
                    <Link href="/privacy" className="inline-flex items-center gap-2 transition hover:text-[#F45B2A]">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#73756D]" />
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="inline-flex items-center gap-2 transition hover:text-[#F45B2A]">
                      <Scale className="h-4 w-4 shrink-0 text-[#73756D]" />
                      Terms
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms#trai-compliance" className="transition hover:text-[#F45B2A]">
                      TRAI &amp; DND
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy#opt-out" className="transition hover:text-[#F45B2A]">
                      Opt-Out Policy
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bigger Orbitai Wordmark sandwiched at z-10 BETWEEN back river (z-0) and translucent front river (z-20) */}
          <div
            aria-hidden="true"
            className="relative z-10 mt-14 px-2 pb-1 sm:mt-16 sm:pb-2 lg:mt-20 lg:px-36 lg:pb-0 lg:-mb-2"
          >
            <div className="select-none text-center font-display text-[clamp(4.2rem,13vw,11rem)] font-extrabold leading-[0.82] tracking-[-0.055em] text-[#202310]">
              Orbit<span className="text-[#F45B2A]">ai</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
