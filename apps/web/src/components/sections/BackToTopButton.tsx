import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function BackToTopButton({ visible }: { visible: boolean }) {
  return (
    <button
      id="to-top"
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cn(
        "fixed right-5 bottom-[calc(20px+env(safe-area-inset-bottom,0px))] z-[60] grid size-12 cursor-pointer place-items-center rounded-full border border-[rgba(242,242,242,0.22)] bg-[#282914] text-[#f2f2f2] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.45)] transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--or)] hover:text-[var(--or)]",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      )}
    >
      <ChevronUp className="size-5" aria-hidden="true" />
    </button>
  );
}
