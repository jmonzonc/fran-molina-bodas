import { getEventCards } from "@/lib/event-cards"
import type { Locale } from "@/lib/i18n/config"
import { BUSINESS_INFO } from "@/lib/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { getContent } from "@/lib/i18n/content"
import { faqSchema, webPageSchema } from "@/lib/schema"
import { HeroSection } from "@/components/hero-section"
import { PortfolioSection } from "@/components/portfolio/home-section"
import { ProcessSection } from "@/components/process-section"
import { ServicesSection } from "@/components/services-section"
import { PricingSection } from "@/components/pricing-section"
import { FaqSection } from "@/components/faq-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

/** Home compartida por los tres idiomas. */
export async function HomePage({ lang }: { lang: Locale }) {
  const covers = (await getEventCards(lang)).map(({ cover }) => cover)

  return (
    <main itemScope itemType="https://schema.org/WebPage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([
          webPageSchema("home", lang, BUSINESS_INFO.name, getDict(lang).meta.homeDescription),
          faqSchema(getContent(lang).faqs, lang),
        ]) }}
      />
      <HeroSection lang={lang} />
      <PortfolioSection covers={covers} />
      <ProcessSection />
      <ServicesSection />
      <PricingSection />
      <FaqSection lang={lang} />
      <ContactSection />
      <Footer />
    </main>
  )
}
