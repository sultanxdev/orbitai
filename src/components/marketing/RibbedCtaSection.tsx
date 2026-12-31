import Link from "next/link";

function CanyonSunriseIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 420"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none block h-[220px] w-full sm:h-[300px] lg:h-[380px]"
      fill="none"
    >
      {/* Concentric Orbital Rising Sun in the exact center valley */}
      <g transform="translate(720, 224)">
        <circle r="168" fill="#FCE9DF" fillOpacity="0.45" />
        <circle r="142" stroke="#F45B2A" strokeOpacity="0.28" strokeWidth="14" />
        <circle r="112" stroke="#F45B2A" strokeOpacity="0.58" strokeWidth="15" />
        <circle r="80" stroke="#F45B2A" strokeWidth="15" />
        <circle r="48" stroke="#FF8D63" strokeWidth="13" />
        <circle r="26" fill="#202310" />
        <circle r="11" fill="#F7F6F2" />
      </g>

      {/* Minimal orange signal dart gliding across the sky (left of sun) */}
      <g transform="translate(458, 128) rotate(-14)">
        <path d="M 0 12 L 32 0 L 18 16 L 14 24 Z" fill="#F45B2A" />
        <path d="M 14 24 L 18 16 L 32 0" stroke="#202310" strokeWidth="1.2" strokeOpacity="0.35" />
      </g>

      {/* Soft Distant Mountain Peaks flanking the rising orbital sun */}
      <path
        d="M 380 420 L 500 318 L 575 344 L 642 294 L 720 330 L 800 288 L 875 340 L 950 312 L 1080 420 Z"
        fill="#E5E3DB"
      />
      <path
        d="M 450 420 L 560 332 L 620 356 L 720 316 L 818 354 L 892 326 L 1000 420 Z"
        fill="#D6D3C7"
      />

      {/* Left Mid Terrace Ridge (stepped canyon geometry) */}
      <path
        d="M 0 112 L 180 112 L 204 146 L 260 156 L 308 196 L 372 204 L 418 248 L 494 268 L 548 314 L 614 334 L 672 370 L 720 378 L 720 420 L 0 420 Z"
        fill="#393C24"
      />

      {/* Right Mid Terrace Ridge (stepped canyon geometry) */}
      <path
        d="M 1440 112 L 1260 112 L 1236 146 L 1180 156 L 1132 196 L 1068 204 L 1022 248 L 946 268 L 892 314 L 826 334 L 768 370 L 720 378 L 720 420 L 1440 420 Z"
        fill="#393C24"
      />

      {/* Left Canyon Highlight Strata Lines */}
      <path
        d="M 0 164 L 222 164 L 274 202 L 348 214 L 402 254 L 484 278"
        stroke="#525638"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 0 232 L 260 232 L 320 264 L 410 278 L 486 318 L 570 338"
        stroke="#4B4E33"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 0 302 L 290 302 L 356 326 L 470 342 L 560 368"
        stroke="#45482F"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right Canyon Highlight Strata Lines */}
      <path
        d="M 1440 164 L 1218 164 L 1166 202 L 1092 214 L 1038 254 L 956 278"
        stroke="#525638"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 1440 232 L 1180 232 L 1120 264 L 1030 278 L 954 318 L 870 338"
        stroke="#4B4E33"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 1440 302 L 1150 302 L 1084 326 L 970 342 L 880 368"
        stroke="#45482F"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left Foreground Deep Olive Cliff Silhouette */}
      <path
        d="M 0 112 L 164 112 L 176 176 L 236 184 L 278 232 L 342 240 L 386 286 L 464 300 L 528 342 L 614 360 L 680 384 L 720 388 L 720 420 L 0 420 Z"
        fill="#202310"
      />

      {/* Right Foreground Deep Olive Cliff Silhouette */}
      <path
        d="M 1440 112 L 1276 112 L 1264 176 L 1204 184 L 1162 232 L 1098 240 L 1054 286 L 976 300 L 912 342 L 826 360 L 760 384 L 720 388 L 720 420 L 1440 420 Z"
        fill="#202310"
      />

      {/* Minimalist Architectural Archway on Left Ledge */}
      <path d="M 278 274 A 24 24 0 0 1 326 274 L 326 302 L 278 302 Z" fill="#14160A" />
      <path d="M 338 282 A 14 14 0 0 1 366 282 L 366 302 L 338 302 Z" fill="#14160A" />

      {/* Minimalist Architectural Archway on Right Ledge */}
      <path d="M 1114 274 A 24 24 0 0 1 1162 274 L 1162 302 L 1114 302 Z" fill="#14160A" />
      <path d="M 1074 282 A 14 14 0 0 1 1102 282 L 1102 302 L 1074 302 Z" fill="#14160A" />

      {/* Minimal Trees on Left & Right Canyon Rims */}
      <g transform="translate(216, 118)" fill="#202310">
        <rect x="-3" y="20" width="6" height="22" rx="2" />
        <ellipse cx="0" cy="14" rx="20" ry="11" />
        <ellipse cx="-11" cy="20" rx="11" ry="7" />
        <ellipse cx="12" cy="18" rx="12" ry="7" />
      </g>
      <g transform="translate(1224, 118)" fill="#202310">
        <rect x="-3" y="20" width="6" height="22" rx="2" />
        <ellipse cx="0" cy="14" rx="20" ry="11" />
        <ellipse cx="-11" cy="20" rx="11" ry="7" />
        <ellipse cx="12" cy="18" rx="12" ry="7" />
      </g>

      {/* Subtle Warm Real-Estate Window Dots on Canyon Silhouettes */}
      <rect x="298" y="256" width="5" height="8" rx="1" fill="#F45B2A" fillOpacity="0.85" />
      <rect x="1136" y="256" width="5" height="8" rx="1" fill="#F45B2A" fillOpacity="0.85" />

      {/* Tiny Glowing Camp Beacon + Minimal Silhouettes in the Valley Floor */}
      <g transform="translate(720, 384)">
        <ellipse cx="0" cy="-2" rx="20" ry="6" fill="#F45B2A" fillOpacity="0.28" />
        <path d="M 0 -18 C -4 -10 -7 -6 -5 0 L 5 0 C 7 -6 4 -10 0 -18 Z" fill="#F45B2A" />
        <path d="M 0 -12 C -2 -7 -3 -4 -2 0 L 2 0 C 3 -4 2 -7 0 -12 Z" fill="#FCE9DF" />
        {/* Left & Right small minimalist figures facing the rising sun */}
        <circle cx="-26" cy="-14" r="3.5" fill="#F7F6F2" />
        <path d="M -31 0 C -31 -8 -21 -8 -21 0 Z" fill="#F7F6F2" />
        <circle cx="28" cy="-12" r="3.2" fill="#F7F6F2" />
        <path d="M 24 0 C 24 -7 32 -7 32 0 Z" fill="#F7F6F2" />
      </g>
    </svg>
  );
}

export function RibbedCtaSection() {
  return (
    <section className="relative w-full overflow-hidden bg-[#F7F6F2] pt-16 text-center text-[#202310] sm:pt-24">
      {/* Clean centered headline & dual pill CTAs on warm OrbitAI background */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
        <h2 className="mx-auto max-w-2xl font-display text-[32px] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#202310] sm:text-[46px] lg:text-[52px]">
          Call every property lead
          <br />
          in 30 seconds<span className="text-[#F45B2A]">.</span>
        </h2>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7">
          <Link
            href="/demo"
            className="inline-flex items-center justify-center rounded-full bg-[#202310] px-6 py-2.5 text-[13.5px] font-semibold text-[#F7F6F2] transition hover:bg-[#313519]"
          >
            Try live demo
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-full border border-[#E5E3DB] bg-white px-6 py-2.5 text-[13.5px] font-semibold text-[#202310] transition hover:border-[#202310]/30"
          >
            Open dashboard
          </Link>
        </div>
      </div>

      {/* Full-bleed canyon sunrise landscape */}
      <div className="relative mt-2 w-full sm:-mt-2">
        <CanyonSunriseIllustration />
      </div>
    </section>
  );
}
