import type { Locale } from "@/lib/i18n/config"
import { HeroSection } from "@/components/hero-section"
import { PortfolioSection } from "@/components/portfolio-section"
import { ProcessSection } from "@/components/process-section"
import { ServicesSection } from "@/components/services-section"
import { PricingSection } from "@/components/pricing-section"
import { FaqSection } from "@/components/faq-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

/** Home compartida por los tres idiomas. */
export function HomePage({ lang }: { lang: Locale }) {
  return (
    <main itemScope itemType="https://schema.org/WebPage">
      <HeroSection lang={lang} />
      <PortfolioSection />
      <ProcessSection />
      <ServicesSection />
      <PricingSection />
      <FaqSection lang={lang} />
      <ContactSection />
      <Footer />
    </main>
  )
}
