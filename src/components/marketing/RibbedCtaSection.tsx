import Link from "next/link";
import { ArrowRight } from "lucide-react";

function CanyonSunriseIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 430"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none block h-[220px] w-full sm:h-[310px] lg:h-[400px]"
      fill="none"
    >
      <defs>
        {/* Soft atmospheric morning glow radiating wide across the valley sky */}
        <radialGradient id="orbit-dawn-glow" cx="50%" cy="56%" r="44%">
          <stop offset="0%" stopColor="#F45B2A" stopOpacity="0.34" />
          <stop offset="32%" stopColor="#FF9B70" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#FCE9DF" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F7F6F2" stopOpacity="0" />
        </radialGradient>

        {/* Outer solar corona halo */}
        <radialGradient id="orbit-sun-corona" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF8D61" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#F45B2A" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F45B2A" stopOpacity="0" />
        </radialGradient>

        {/* Real luminous rising sun disk gradient */}
        <linearGradient id="orbit-sun-disk" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="38%" stopColor="#FFB088" />
          <stop offset="78%" stopColor="#F45B2A" />
          <stop offset="100%" stopColor="#D94214" />
        </linearGradient>

        <radialGradient id="orbit-beacon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F45B2A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#F45B2A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Warm dawn atmospheric wash radiating into the cream sky */}
      <rect x="0" y="0" width="1440" height="430" fill="url(#orbit-dawn-glow)" />

      {/* Real luminous rising sun with soft corona peeking over the canyon peaks */}
      <g transform="translate(720, 266)">
        <circle r="196" fill="url(#orbit-sun-corona)" />
        <circle r="136" fill="#FCE9DF" fillOpacity="0.42" />
        <circle r="106" fill="url(#orbit-sun-disk)" />
        {/* Delicate horizontal morning haze shimmer slicing across lower sun */}
        <rect x="-150" y="18" width="300" height="8" rx="4" fill="#FCE9DF" fillOpacity="0.34" />
        <rect x="-126" y="34" width="252" height="5" rx="2.5" fill="#F7F6F2" fillOpacity="0.28" />
      </g>

      {/* Minimal distant birds gliding on the right sky */}
      <path
        d="M 930 144 Q 938 136 946 143 Q 954 136 962 144"
        stroke="#202310"
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M 964 128 Q 970 122 976 127 Q 982 122 988 128"
        stroke="#202310"
        strokeOpacity="0.22"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Far distant hazy mountain range */}
      <path
        d="M 350 430 L 478 308 L 548 336 L 634 278 L 720 322 L 812 276 L 888 332 L 966 302 L 1106 430 Z"
        fill="#E5E3DB"
      />
      {/* Mid distant warm-stone peaks */}
      <path
        d="M 438 430 L 552 326 L 616 352 L 720 308 L 826 350 L 896 322 L 1018 430 Z"
        fill="#D2CFC3"
      />

      {/* Left mid stepped canyon terrace */}
      <path
        d="M 0 110 L 182 110 L 208 148 L 266 156 L 316 198 L 380 208 L 424 252 L 500 274 L 554 318 L 620 340 L 676 374 L 720 384 L 720 430 L 0 430 Z"
        fill="#393C24"
      />
      {/* Right mid stepped canyon terrace */}
      <path
        d="M 1440 110 L 1258 110 L 1232 148 L 1174 156 L 1124 198 L 1060 208 L 1016 252 L 940 274 L 886 318 L 820 340 L 764 374 L 720 384 L 720 430 L 1440 430 Z"
        fill="#393C24"
      />

      {/* Left canyon strata highlights */}
      <path
        d="M 0 164 L 222 164 L 278 202 L 352 214 L 408 256 L 490 280"
        stroke="#565A3B"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 0 232 L 264 232 L 324 266 L 414 282 L 490 322 L 574 342"
        stroke="#4B4F33"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 0 304 L 296 304 L 364 330 L 478 348 L 566 374"
        stroke="#42462D"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right canyon strata highlights */}
      <path
        d="M 1440 164 L 1218 164 L 1162 202 L 1088 214 L 1032 256 L 950 280"
        stroke="#565A3B"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 1440 232 L 1176 232 L 1116 266 L 1026 282 L 950 322 L 866 342"
        stroke="#4B4F33"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 1440 304 L 1144 304 L 1076 330 L 962 348 L 874 374"
        stroke="#42462D"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left foreground deep olive cliff */}
      <path
        d="M 0 110 L 166 110 L 178 176 L 238 186 L 282 234 L 346 244 L 390 290 L 468 304 L 532 346 L 616 364 L 682 388 L 720 392 L 720 430 L 0 430 Z"
        fill="#202310"
      />
      {/* Right foreground deep olive cliff */}
      <path
        d="M 1440 110 L 1274 110 L 1262 176 L 1202 186 L 1158 234 L 1094 244 L 1050 290 L 972 304 L 908 346 L 824 364 L 758 388 L 720 392 L 720 430 L 1440 430 Z"
        fill="#202310"
      />

      {/* Subtle architectural archways carved into left & right cliffs */}
      <path d="M 274 276 A 24 24 0 0 1 322 276 L 322 308 L 274 308 Z" fill="#13150A" />
      <path d="M 336 286 A 14 14 0 0 1 364 286 L 364 308 L 336 308 Z" fill="#13150A" />
      <path d="M 1118 276 A 24 24 0 0 1 1166 276 L 1166 308 L 1118 308 Z" fill="#13150A" />
      <path d="M 1076 286 A 14 14 0 0 1 1104 286 L 1104 308 L 1076 308 Z" fill="#13150A" />

      {/* Minimalist warm real-estate lit window accents */}
      <rect x="294" y="256" width="5" height="9" rx="1" fill="#F45B2A" fillOpacity="0.9" />
      <rect x="303" y="256" width="5" height="9" rx="1" fill="#FCE9DF" fillOpacity="0.8" />
      <rect x="1134" y="256" width="5" height="9" rx="1" fill="#F45B2A" fillOpacity="0.9" />
      <rect x="1143" y="256" width="5" height="9" rx="1" fill="#FCE9DF" fillOpacity="0.8" />

      {/* Minimal olive valley trees perched on canyon rims */}
      <g transform="translate(216, 114)" fill="#202310">
        <rect x="-3" y="22" width="6" height="26" rx="2" />
        <ellipse cx="0" cy="14" rx="22" ry="12" />
        <ellipse cx="-12" cy="21" rx="12" ry="7" />
        <ellipse cx="13" cy="19" rx="13" ry="7" />
      </g>
      <g transform="translate(1224, 114)" fill="#202310">
        <rect x="-3" y="22" width="6" height="26" rx="2" />
        <ellipse cx="0" cy="14" rx="22" ry="12" />
        <ellipse cx="-12" cy="21" rx="12" ry="7" />
        <ellipse cx="13" cy="19" rx="13" ry="7" />
      </g>
      {/* Secondary smaller ridge shrubs */}
      <g transform="translate(126, 98)" fill="#202310">
        <ellipse cx="0" cy="12" rx="14" ry="8" />
        <ellipse cx="10" cy="14" rx="9" ry="5" />
      </g>
      <g transform="translate(1314, 98)" fill="#202310">
        <ellipse cx="0" cy="12" rx="14" ry="8" />
        <ellipse cx="-10" cy="14" rx="9" ry="5" />
      </g>

      {/* Center valley beacon glow & two tiny silhouettes facing the sunrise */}
      <g transform="translate(720, 388)">
        <circle cx="0" cy="-6" r="34" fill="url(#orbit-beacon-glow)" />
        <path d="M 0 -19 C -4.5 -10 -7.5 -5 -5 0 L 5 0 C 7.5 -5 4.5 -10 0 -19 Z" fill="#F45B2A" />
        <path d="M 0 -12 C -2 -7 -3.5 -3 -2 0 L 2 0 C 3.5 -3 2 -7 0 -12 Z" fill="#FCE9DF" />
        <circle cx="-27" cy="-14" r="3.6" fill="#F7F6F2" />
        <path d="M -32 0 C -32 -8.5 -22 -8.5 -22 0 Z" fill="#F7F6F2" />
        <circle cx="28" cy="-12" r="3.3" fill="#F7F6F2" />
        <path d="M 23.5 0 C 23.5 -7.5 32.5 -7.5 32.5 0 Z" fill="#F7F6F2" />
      </g>
    </svg>
  );
}

export function RibbedCtaSection() {
  return (
    <section className="relative w-full overflow-hidden bg-[#F7F6F2] pt-14 text-center text-[#202310] sm:pt-20">
      {/* Crisp Zero-inspired centered headline & dual pill CTAs on warm OrbitAI sky */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 sm:px-8 lg:px-10">
        <h2 className="mx-auto max-w-2xl font-display text-[32px] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#202310] sm:text-[48px] lg:text-[54px]">
          First response wins
          <br />
          every property enquiry<span className="text-[#F45B2A]">.</span>
        </h2>

        <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
          <Link
            href="/request-access"
            className="group inline-flex w-full max-w-[240px] items-center justify-center gap-2.5 rounded-[14px] border border-white/15 bg-[#202310] px-7 py-3 text-[13.5px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_26px_-12px_rgba(32,35,16,0.55)] transition hover:bg-[#2c3017] sm:w-auto sm:max-w-none"
          >
            Request early access
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#sample-call"
            className="inline-flex w-full max-w-[240px] items-center justify-center rounded-[14px] border border-[#E5E3DB] bg-white px-7 py-3 text-[13.5px] font-semibold text-[#202310] transition hover:border-[#202310]/30 sm:w-auto sm:max-w-none"
          >
            Try sample call
          </a>
        </div>

        <p className="mt-4 text-[11.5px] font-medium tracking-[0.04em] text-[#73756D]">
          Meta &amp; Google Ads &middot; 09:00&ndash;20:45 IST &middot; 3-minute polite call limit
        </p>
      </div>

      {/* Full-bleed OrbitAI canyon sunrise landscape */}
      <div className="relative mt-2 w-full sm:-mt-1">
        <CanyonSunriseIllustration />
      </div>
    </section>
  );
}
