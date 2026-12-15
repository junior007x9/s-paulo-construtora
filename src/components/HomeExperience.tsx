"use client";

import { useState } from "react";
import type { Project, QuotePrefill } from "@/lib/types";
import type { HouseModelKey } from "./scene/HouseModels";
import { Navbar } from "./Navbar";
import { Hero3D } from "./Hero3D";
import { ProjectsSection } from "./ProjectsSection";
import { MaqueteStudio } from "./MaqueteStudio";
import { ServicesSection } from "./ServicesSection";
import { FinancingSection } from "./FinancingSection";
import { AboutReviewsSection } from "./AboutReviewsSection";
import { ContactSection } from "./ContactSection";
import { Footer } from "./Footer";
import { WhatsAppFloat } from "./WhatsAppFloat";

export function HomeExperience({ projects }: { projects: Project[] }) {
  const [selectedModel, setSelectedModel] =
    useState<HouseModelKey>("diamante-250");
  const [prefill, setPrefill] = useState<QuotePrefill | null>(null);
  const [prefillVersion, setPrefillVersion] = useState(0);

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

  return (
    <>
      <Navbar />
      <main>
        <Hero3D />
        <ProjectsSection projects={projects} onInspect3D={handleInspect3D} />
        <MaqueteStudio
          selectedModel={selectedModel}
          onSelectModel={setSelectedModel}
          onRequestQuote={handleQuotePrefill}
        />
        <ServicesSection onSelectService={handleQuotePrefill} />
        <FinancingSection onApplySimulation={handleQuotePrefill} />
        <AboutReviewsSection />
        <ContactSection prefill={prefill} prefillVersion={prefillVersion} />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
