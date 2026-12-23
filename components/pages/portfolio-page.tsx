import type { Metadata } from "next"

import { BUSINESS_INFO, SITE_URL } from "@/lib/config"
import { OG_LOCALE, ROUTES, languageAlternates, type Locale } from "@/lib/i18n/config"
import { getContent } from "@/lib/i18n/content"
import { getDict } from "@/lib/i18n/dictionaries"
import { FIXED_EVENTS, portfolioById, type EventCard } from "@/lib/portfolio-data"
import { getPublishedEvents, toEventCard } from "@/lib/published-photos"
import { breadcrumbSchema } from "@/lib/schema"
import { Container, Section } from "@/components/ui/container"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"
import { EventGrid } from "@/components/portfolio/event-grid"

export function portfolioMetadata(lang: Locale): Metadata {
  const t = getDict(lang).meta
  const url = `${SITE_URL}${ROUTES[lang].portfolio}`
  const image = `${SITE_URL}/og-fotografo-bodas-tarragona.jpg`
  return {
    title: { absolute: t.portfolioTitle },
    description: t.portfolioDescription,
    alternates: { canonical: url, languages: languageAlternates("portfolio", SITE_URL) },
    openGraph: {
      title: t.portfolioTitle,
      description: t.portfolioDescription,
      url,
      type: "website",
      locale: OG_LOCALE[lang],
      siteName: BUSINESS_INFO.name,
      images: [{ url: image, width: 1200, height: 630, alt: t.portfolioTitle }],
    },
    twitter: { card: "summary_large_image", title: t.portfolioTitle, description: t.portfolioDescription, images: [image] },
  }
}

function fixedEvents(lang: Locale): EventCard[] {
  const texts = getContent(lang).portfolio
  return FIXED_EVENTS.map(({ id, category, venue, area, photoIds }) => {
    const photos = portfolioById(photoIds).map(({ id: photoId, image }) => ({ id: photoId, category, image, ...texts[photoId] }))
    const place = typeof venue === "object" ? venue[lang] : venue
    return { id, category, title: place ?? area, area: place ? area : "", count: photos.length, cover: photos[0], photos }
  })
}

/** Portfolio completo: primero los eventos que publica Fran, después los fijos. */
export async function PortfolioPage({ lang }: { lang: Locale }) {
  const t = getDict(lang)
  const events = [...(await getPublishedEvents()).map((event) => toEventCard(event, lang)), ...fixedEvents(lang)]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema(lang, [{ name: t.nav.portfolio, path: ROUTES[lang].portfolio }])),
        }}
      />
      <main itemScope itemType="https://schema.org/CollectionPage">
        <header className="sobre-oscuro grano bg-[#111827] pb-14 pt-32 text-center sm:pb-20 sm:pt-44">
          <Container width="content">
            <h1 className="mb-5 font-serif text-[clamp(2.4rem,1.5rem+3.6vw,4.75rem)] leading-[1.04] text-balance text-white" itemProp="name">
              {t.portfolio.pageTitle}
            </h1>
            <p className="mx-auto max-w-[52ch] text-balance text-white/75">{t.portfolio.pageIntro}</p>
          </Container>
        </header>
        <Section className="bg-background" aria-label={t.portfolio.sectionAria}>
          <Container width="wide">
            <EventGrid events={events} />
          </Container>
        </Section>
        <ContactSection />
        <Footer />
      </main>
    </>
  )
}
