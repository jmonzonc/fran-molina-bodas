import { createRoot } from "react-dom/client"

import { AlbumBand } from "@/components/album-band"
import { ContactSection } from "@/components/contact-section"
import { FaqSection } from "@/components/faq-section"
import { Footer } from "@/components/footer"
import { HeroSection } from "@/components/hero-section"
import { I18nProvider } from "@/components/i18n-provider"
import { Navbar } from "@/components/navbar"
import { PortfolioSection } from "@/components/portfolio-section"
import { PricingSection } from "@/components/pricing-section"
import { ProcessSection } from "@/components/process-section"
import { RingsCursor } from "@/components/rings-cursor"
import { ScrollProgress } from "@/components/scroll-progress"
import { ServicesSection } from "@/components/services-section"
import { SmoothScroll } from "@/components/smooth-scroll"
import { FloatingWhatsApp } from "@/components/floating-whatsapp"

createRoot(document.getElementById("app")!).render(
  <I18nProvider lang="es">
    <SmoothScroll />
    <ScrollProgress />
    <Navbar />
    <main id="inicio">
      <HeroSection lang="es" />
      <PortfolioSection />
      <ProcessSection />
      <ServicesSection />
      <PricingSection />
      <AlbumBand />
      <FaqSection lang="es" />
      <ContactSection />
      <Footer />
    </main>
    <FloatingWhatsApp />
    <RingsCursor />
  </I18nProvider>,
)
