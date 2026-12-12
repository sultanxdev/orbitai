import { useEffect, useRef, useState } from "react";
import { HEADER_CTA, NAV_ITEMS } from "@/data/landing-content";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { OrbitLogo } from "./SectionFrame";

interface SiteHeaderProps {
  scrolled: boolean;
  activeSection: string;
}

export function SiteHeader({ scrolled, activeSection }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        menuOpen &&
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClickOutside);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      id="site-header"
      className={cn(
        "sticky top-0 z-50 border-b border-transparent bg-[rgba(242,242,242,0.88)] backdrop-blur-[12px] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
        scrolled &&
          "border-b-[var(--line)] bg-[rgba(242,242,242,0.94)] shadow-[0_10px_30px_-24px_rgba(40,41,20,0.32)]"
      )}
    >
      <div className="mx-auto grid h-[70px] w-[min(1224px,calc(100%-(var(--gutter)*2)))] grid-cols-[1fr_auto_1fr] items-center gap-4 px-7 max-[960px]:grid-cols-[1fr_auto_auto] max-[960px]:px-5 max-sm:h-16 max-sm:grid-cols-[1fr_auto] max-sm:px-3.5">
        <OrbitLogo />

        <nav
          aria-label="Primary"
          className="flex items-center gap-1 max-[960px]:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={cn(
                  "relative rounded-[8px] px-[13px] py-2 text-[14px] font-medium text-[var(--muted)] transition-colors duration-150 hover:bg-[var(--pill)] hover:text-[var(--ink)]",
                  isActive &&
                    "font-semibold text-[var(--ink)] after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-[var(--or)]"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <Button
          asChild
          size="sm"
          className="justify-self-end max-sm:hidden"
        >
          <a href={HEADER_CTA.href}>
            {HEADER_CTA.label}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
            >
              →
            </span>
          </a>
        </Button>

        <button
          id="mb"
          type="button"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="mp"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="hidden size-10 cursor-pointer place-items-center justify-self-end rounded-[10px] border border-[var(--line-strong)] bg-[var(--surface)] p-0 text-[var(--ink)] transition-colors hover:border-[var(--ink)] max-[960px]:grid"
        >
          <span className="relative block h-[11px] w-[17px]" aria-hidden="true">
            <i
              className={cn(
                "absolute top-[1px] left-0 h-[1.8px] w-full rounded-[2px] bg-current transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                menuOpen && "translate-y-[3.6px] rotate-45"
              )}
            />
            <i
              className={cn(
                "absolute bottom-[1px] left-0 h-[1.8px] w-full rounded-[2px] bg-current transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                menuOpen && "-translate-y-[3.6px] -rotate-45"
              )}
            />
          </span>
        </button>
      </div>

      {/* Smooth Slide-Down Mobile Drawer */}
      <div
        id="mp"
        role="region"
        aria-label="Mobile navigation"
        className={cn(
          "pointer-events-none absolute right-0 left-0 top-full grid grid-rows-[0fr] border-b border-transparent bg-[rgba(242,242,242,0.98)] shadow-[0_24px_48px_-20px_rgba(40,41,20,0.2)] backdrop-blur-[12px] transition-all duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]",
          menuOpen && "pointer-events-auto grid-rows-[1fr] border-b-[var(--line)]"
        )}
      >
        <div
          className={cn(
            "grid overflow-hidden px-6 transition-[padding] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]",
            menuOpen ? "pt-2 pb-6" : "py-0"
          )}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                "border-b border-[var(--line)] px-1 py-[13px] text-[15px] font-medium",
                activeSection === item.id && "font-semibold text-[var(--or)]"
              )}
            >
              {item.label}
            </a>
          ))}
          <Button asChild className="mt-4 w-full">
            <a href={HEADER_CTA.href} onClick={() => setMenuOpen(false)}>
              {HEADER_CTA.label}
              <span aria-hidden="true">→</span>
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
