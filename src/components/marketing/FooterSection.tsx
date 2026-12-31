import Link from "next/link";
import { FileText, LayoutDashboard, Phone, Send } from "lucide-react";
import { OrbitMark } from "@/components/brand/OrbitLogo";

export function FooterSection() {
  return (
    <footer className="relative overflow-hidden bg-[#F7F6F2] pt-8 text-[#202310]">
      {/* Full-bleed River Wave flowing edge-to-edge across the entire viewport */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[155px] w-full sm:h-[180px] lg:h-[205px]"
        fill="none"
      >
        <path
          d="M 0 74 C 180 28, 340 112, 540 68 C 740 24, 930 108, 1160 58 C 1290 30, 1380 48, 1440 62 L 1440 200 L 0 200 Z"
          fill="#FCE9DF"
        />
        <path
          d="M 0 108 C 210 154, 410 58, 660 102 C 880 142, 1080 68, 1290 104 C 1365 116, 1410 112, 1440 104 L 1440 200 L 0 200 Z"
          fill="#F45B2A"
          fillOpacity="0.14"
        />
        <path
          d="M 0 146 C 240 112, 480 172, 740 132 C 980 96, 1200 158, 1440 124 L 1440 200 L 0 200 Z"
          fill="#F45B2A"
          fillOpacity="0.12"
        />
        <path
          d="M 0 92 C 220 52, 420 128, 660 88 C 900 48, 1120 124, 1440 80"
          stroke="#F45B2A"
          strokeOpacity="0.18"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 0 130 C 260 162, 500 94, 760 126 C 1020 156, 1230 100, 1440 120"
          stroke="#F45B2A"
          strokeOpacity="0.14"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
        {/* Unified pipe-and-flask footer container (transparent bg so full-bleed river flows behind) */}
        <div className="relative">
          {/* Desktop Top Horizontal Pipe Rail (non-scaling strokes keep uniform thickness) */}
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
            <path
              d="M 940 54 L 1038 54 Q 1056 54 1056 72 L 1056 84"
              stroke="#F45B2A"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Desktop Left Straight Vertical Pipe down to Conical Flask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[106px] left-[5.7143%] top-[82px] z-0 hidden w-[15px] -translate-x-1/2 border-x-[2.25px] border-[#202310] bg-[#ECEAE3] lg:block"
          />

          {/* Desktop Right Straight Vertical Pipe down to S-Bend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[268px] left-[94.2857%] top-[82px] z-0 hidden w-[15px] -translate-x-1/2 border-x-[2.25px] border-[#202310] bg-[#ECEAE3] lg:flex lg:justify-center"
          >
            <div className="h-full w-[5px] bg-[#F45B2A]" />
          </div>

          {/* Mobile Top Pipe Rail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 420 52"
            preserveAspectRatio="xMidYMin slice"
            className="pointer-events-none block h-12 w-full lg:hidden"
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
              d="M -10 18 L 210 18"
              stroke="#F45B2A"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Left conical flask & right pouring flask sit above the full-bleed river */}

          {/* Desktop Left Conical Flask anchored at the very bottom */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 152"
            className="pointer-events-none absolute bottom-0 left-[5.7143%] z-20 hidden h-[146px] w-[96px] -translate-x-1/2 lg:block"
            fill="none"
          >
            <circle cx="50" cy="14" r="5.5" fill="#F45B2A" stroke="#202310" strokeWidth="2.3" />
            <path
              d="M37 42 L63 42 L63 69 L92 143 Q96 150 85 150 L15 150 Q4 150 8 143 L37 69 Z"
              fill="#F7F6F2"
              stroke="#202310"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M25 100 Q41 89 56 99 T77 97 L92 143 Q96 150 85 150 L15 150 Q4 150 8 143 Z"
              fill="#F45B2A"
              fillOpacity="0.88"
            />
            <path
              d="M37 42 L63 42 L63 69 L92 143 Q96 150 85 150 L15 150 Q4 150 8 143 L37 69 Z"
              stroke="#202310"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect
              x="31"
              y="34"
              width="38"
              height="9"
              rx="4.5"
              fill="#ECEAE3"
              stroke="#202310"
              strokeWidth="2.4"
            />
          </svg>

          {/* Desktop Right S-Bend + Round Pouring Flask anchored at the very bottom */}
          <svg
            aria-hidden="true"
            viewBox="0 0 152 272"
            style={{ left: "calc(94.2857% - 104px)" }}
            className="pointer-events-none absolute bottom-0 z-20 hidden h-[272px] w-[152px] lg:block"
            fill="none"
          >
            {/* S-Bend Pipe connected to right vertical pipe at x=104 */}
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

            {/* Floating droplets */}
            <circle cx="38" cy="148" r="4.5" fill="#F7F6F2" stroke="#202310" strokeWidth="2.1" />
            <circle cx="52" cy="172" r="3" fill="#F45B2A" stroke="#202310" strokeWidth="1.8" />

            {/* Pouring stream flowing down into the bottom wave */}
            <path
              d="M 48 194 Q 28 214 31 272"
              stroke="#F45B2A"
              strokeWidth="8.5"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />

            {/* Round Flask */}
            <circle
              cx="104"
              cy="224"
              r="46"
              fill="#F45B2A"
              fillOpacity="0.9"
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
            className="pointer-events-none absolute bottom-0 right-1 z-10 h-[96px] w-[92px] opacity-90 sm:h-[112px] sm:w-[108px] lg:hidden"
            fill="none"
          >
            <path
              d="M 44 82 Q 26 102 28 156"
              stroke="#F45B2A"
              strokeWidth="7.5"
              strokeOpacity="0.78"
              strokeLinecap="round"
            />
            <circle
              cx="96"
              cy="108"
              r="42"
              fill="#F45B2A"
              fillOpacity="0.88"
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

          {/* Footer Content positioned cleanly BETWEEN both flasks */}
          <div className="relative z-10 px-4 pt-8 sm:px-6 lg:px-40 lg:pt-28">
            {/* 3-Column Navigation Structure */}
            <div className="grid gap-10 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-6">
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
                <p className="mt-4 max-w-sm text-[14px] leading-[1.65] text-[#73756D]">
                  A smarter first response to every property enquiry. Calling Meta &amp; Google Ads leads automatically in 30 seconds.
                </p>
              </div>

              <div className="md:col-span-3">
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
            </div>

            {/* Orbitai Wordmark sitting BETWEEN both flasks over the flowing river wave */}
            <div
              aria-hidden="true"
              className="mt-16 pb-4 select-none text-center font-display text-[clamp(3.5rem,11.5vw,9.25rem)] font-extrabold leading-[0.86] tracking-[-0.055em] text-[#202310] sm:mt-20 sm:pb-5 lg:mt-24 lg:pb-6"
            >
              Orbit<span className="text-[#F45B2A]">ai</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
