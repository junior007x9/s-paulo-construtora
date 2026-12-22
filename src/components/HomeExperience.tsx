"use client";

import { useState } from "react";
import type { Project, QuotePrefill } from "@/lib/types";
import type { HouseModelKey } from "./scene/HouseModels";
import { Navbar } from "./Navbar";
import { ScrollChapterBar } from "./ScrollChapterBar";
import { HeroCinema } from "./HeroCinema";
import { PanoramaExplorer } from "./PanoramaExplorer";
import { FacadesShowcase } from "./FacadesShowcase";
import { BeforeAfterComparator } from "./BeforeAfterComparator";
import { StandardsCompareSection } from "./StandardsCompareSection";
import { MaqueteStudio } from "./MaqueteStudio";
import { ProjectsSection } from "./ProjectsSection";
import { TeamSpotlight } from "./TeamSpotlight";
import { ServicesSection } from "./ServicesSection";
import { FinancingSection } from "./FinancingSection";
import { AboutReviewsSection } from "./AboutReviewsSection";
import { FaqSection } from "./FaqSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "./WhatsAppFloat";
import {
  CinematicLightbox,
  type LightboxSlide,
} from "./CinematicLightbox";

export function HomeExperience({ projects }: { projects: Project[] }) {
  const [selectedModel, setSelectedModel] =
    useState<HouseModelKey>("diamante-250");
  const [prefill, setPrefill] = useState<QuotePrefill | null>(null);
  const [prefillVersion, setPrefillVersion] = useState(0);

  const [lightboxSlides, setLightboxSlides] = useState<LightboxSlide[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  function handleInspect3D(model: HouseModelKey) {
    setSelectedModel(model);
    window.history.replaceState(null, "", "#maquete");
    document.getElementById("maquete")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleQuotePrefill(next: QuotePrefill) {
    setPrefill(next);
    setPrefillVersion((v) => v + 1);
    window.history.replaceState(null, "", "#orcamento");
    document.getElementById("orcamento")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleOpenLightbox(slides: LightboxSlide[], index: number) {
    setLightboxSlides(slides);
    setLightboxIndex(index);
  }

  return (
    <>
      <ScrollChapterBar />
      <Navbar />
      <main>
        <HeroCinema />
        <PanoramaExplorer
          onOpenLightbox={handleOpenLightbox}
          onRequestQuote={handleQuotePrefill}
        />
        <FacadesShowcase
          onOpenLightbox={handleOpenLightbox}
          onRequestQuote={handleQuotePrefill}
        />
        <BeforeAfterComparator />
        <StandardsCompareSection onSelectStandard={handleQuotePrefill} />
        <MaqueteStudio
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          onRequestQuote={handleQuotePrefill}
        />
        <ProjectsSection projects={projects} onInspect3D={handleInspect3D} />
        <TeamSpotlight />
        <ServicesSection onSelectService={handleQuotePrefill} />
        <FinancingSection onApplySimulation={handleQuotePrefill} />
        <AboutReviewsSection />
        <FaqSection />
        <ContactSection prefill={prefill} prefillVersion={prefillVersion} />
      </main>
      <Footer />
      <WhatsAppFloat />
      <CinematicLightbox
        slides={lightboxSlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
}
