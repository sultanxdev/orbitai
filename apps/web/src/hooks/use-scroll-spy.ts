import { useEffect, useState } from "react";

interface ScrollState {
  progress: number;
  scrolled: boolean;
  showBackToTop: boolean;
  activeSection: string;
}

export function useScrollSpy(sectionIds: string[]): ScrollState {
  const [state, setState] = useState<ScrollState>({
    progress: 0,
    scrolled: false,
    showBackToTop: false,
    activeSection: "",
  });

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

      let activeSection = "";
      if (y >= 300) {
        const scrollPos = y + 150;
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el && el.offsetTop <= scrollPos) {
            activeSection = id;
          }
        }
      }

      setState({
        progress,
        scrolled: y > 12,
        showBackToTop: y > 600,
        activeSection,
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sectionIds]);

  return state;
}
