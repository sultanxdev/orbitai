import { useMemo, useState } from "react";
import { NAV_ITEMS, type LegalDocType } from "@/data/landing-content";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { AnnouncementBar } from "@/components/sections/AnnouncementBar";
import { BackToTopButton } from "@/components/sections/BackToTopButton";
import { BestForSection } from "@/components/sections/BestForSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { EarlyAccessSection } from "@/components/sections/EarlyAccessSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { LegalDialog } from "@/components/sections/LegalDialog";
import { PilotSection } from "@/components/sections/PilotSection";
import { ProblemSection } from "@/components/sections/ProblemSection";
import { ProductInterfaceSection } from "@/components/sections/ProductInterfaceSection";
import { ReliabilitySection } from "@/components/sections/ReliabilitySection";
import { SampleCallSection } from "@/components/sections/SampleCallSection";
import { ScrollProgress } from "@/components/sections/ScrollProgress";
import { SectionDivider } from "@/components/sections/SectionFrame";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";

export function App() {
  const sectionIds = useMemo(() => NAV_ITEMS.map((item) => item.id), []);
  const { progress, scrolled, showBackToTop, activeSection } =
    useScrollSpy(sectionIds);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  return (
    <>
      <ScrollProgress progress={progress} />
      <AnnouncementBar />
      <SiteHeader scrolled={scrolled} activeSection={activeSection} />

      <main id="top">
        <HeroSection />
        <SectionDivider />

        <ProblemSection />
        <SectionDivider />

        <CapabilitiesSection />
        <SectionDivider />

        <HowItWorksSection />
        <SectionDivider />

        <SampleCallSection />
        <SectionDivider />

        <ProductInterfaceSection />
        <SectionDivider />

        <ReliabilitySection />
        <SectionDivider />

        <BestForSection />
        <SectionDivider />

        <PilotSection />
        <SectionDivider />

        <FaqSection />
        <SectionDivider />

        <EarlyAccessSection onOpenLegal={setLegalDoc} />
      </main>

      <SiteFooter onOpenLegal={setLegalDoc} />
      <BackToTopButton visible={showBackToTop} />
      <LegalDialog activeDoc={legalDoc} onClose={() => setLegalDoc(null)} />
    </>
  );
}

export default App;
