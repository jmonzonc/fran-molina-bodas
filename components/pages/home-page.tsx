import type { Locale } from "@/lib/i18n/config"
import { getContent } from "@/lib/i18n/content"
import { eventCover, getPublishedEvents } from "@/lib/published-photos"
import { faqSchema } from "@/lib/schema"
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
  const covers = (await getPublishedEvents()).map((event) => eventCover(event, lang))

  return (
    <main itemScope itemType="https://schema.org/WebPage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(getContent(lang).faqs, lang)) }}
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
