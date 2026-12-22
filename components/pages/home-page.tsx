import type { Locale } from "@/lib/i18n/config"
import { getContent } from "@/lib/i18n/content"
import { getPublishedPhotos, toGalleryItem } from "@/lib/published-photos"
import { faqSchema } from "@/lib/schema"
import { HeroSection } from "@/components/hero-section"
import { PortfolioSection } from "@/components/portfolio-section"
import { ProcessSection } from "@/components/process-section"
import { ServicesSection } from "@/components/services-section"
import { PricingSection } from "@/components/pricing-section"
import { FaqSection } from "@/components/faq-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

/** Home compartida por los tres idiomas. */
export async function HomePage({ lang }: { lang: Locale }) {
  const published = (await getPublishedPhotos()).map((photo) => toGalleryItem(photo, lang))

  return (
    <main itemScope itemType="https://schema.org/WebPage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(getContent(lang).faqs, lang)) }}
      />
      <HeroSection lang={lang} />
      <PortfolioSection published={published} />
      <ProcessSection />
      <ServicesSection />
      <PricingSection />
      <FaqSection lang={lang} />
      <ContactSection />
      <Footer />
    </main>
  )
}
