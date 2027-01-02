"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function TopRouteProgress() {
  const pathname = usePathname();
  const isFirst = useRef(true);
  const [animKey, setAnimKey] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    setAnimKey((k) => k + 1);
    setActive(true);

    const timer = window.setTimeout(() => setActive(false), 520);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!active) return null;

  return (
    <div
      key={animKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px] overflow-hidden"
    >
      <div className="orbit-top-loader h-full bg-[#F45B2A] shadow-[0_0_10px_rgba(244,91,42,0.85)]" />
    </div>
  );
}
