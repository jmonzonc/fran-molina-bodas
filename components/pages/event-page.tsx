import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"

import { BUSINESS_INFO, SITE_URL } from "@/lib/config"
import { framingStyle } from "@/lib/framing"
import { OG_LOCALE, ROUTES, type Locale } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import {
  eventAlternates,
  eventCover,
  eventDescription,
  eventGallery,
  eventPath,
  getPublishedEvent,
  getPublishedEvents,
  isIndexable,
  type PublishedEvent,
} from "@/lib/published-photos"
import { breadcrumbSchema } from "@/lib/schema"
import { Container, Section } from "@/components/ui/container"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"
import { TextLink } from "@/components/text-link"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"
import { EventGallery } from "@/components/portfolio/event-gallery"

export interface EventPageProps {
  params: Promise<{ evento: string }>
}

export const eventParams = async () => (await getPublishedEvents()).map(({ slug }) => ({ evento: slug }))

const placeOf = (event: PublishedEvent) => [event.venue, event.area].filter(Boolean).join(", ")

export async function eventMetadata(lang: Locale, { params }: EventPageProps): Promise<Metadata> {
  const event = await getPublishedEvent((await params).evento)
  if (!event) return { robots: { index: false } }

  const t = getDict(lang).portfolio
  const cover = eventCover(event, lang)
  const title = `${t.filters[event.category]} · ${placeOf(event)}`
  const phrase = eventDescription(event, lang)
  const summary = t.eventDescription(t.filters[event.category], placeOf(event), event.photos.length)
  const description = phrase ? `${phrase.replace(/[.\s]+$/, "")}. ${summary}` : summary
  const url = `${SITE_URL}${eventPath(event, lang)}`
  return {
    title: { absolute: `${title} | ${BUSINESS_INFO.shortName}` },
    description,
    alternates: { canonical: url, languages: eventAlternates(event) },
    ...(isIndexable(event) ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: OG_LOCALE[lang],
      siteName: BUSINESS_INFO.name,
      images: [{ url: cover.image, alt: cover.alt }],
    },
    twitter: { card: "summary_large_image", title, description, images: [cover.image] },
  }
}

export async function EventPage({ lang, params }: EventPageProps & { lang: Locale }) {
  const { evento } = await params
  const event = await getPublishedEvent(evento)
  if (!event) notFound()
  if (event.slug !== evento) permanentRedirect(eventPath(event, lang))

  const t = getDict(lang)
  const photos = eventGallery(event, lang)
  const phrase = eventDescription(event, lang)
  const cover = eventCover(event, lang)
  const name = `${t.portfolio.filters[event.category]} · ${event.venue ?? event.area}`

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbSchema(lang, [
              { name: t.nav.portfolio, path: ROUTES[lang].portfolio },
              { name, path: eventPath(event, lang) },
            ]),
            {
              "@context": "https://schema.org",
              "@type": "ImageGallery",
              name,
              ...(phrase && { description: phrase }),
              url: `${SITE_URL}${eventPath(event, lang)}`,
              contentLocation: { "@type": "Place", name: placeOf(event) },
              image: photos.map((photo) => ({
                "@type": "ImageObject",
                contentUrl: photo.image,
                caption: photo.alt,
                creator: { "@id": `${SITE_URL}/#person` },
              })),
            },
          ]).replace(/</g, "\\u003c"),
        }}
      />
      <main>
        <section data-alianzas="" className="hero-v2 sobre-oscuro relative h-[72svh] min-h-[480px] w-full overflow-hidden bg-[#0f1a2b]">
          <div className="hero-v2-media absolute inset-0 [container-type:size]">
            <PortfolioImage
              photo={cover}
              fill
              priority
              fetchPriority="high"
              quality={85}
              sizes="100vw"
              className="object-cover object-[50%_30%]"
              style={framingStyle(cover.framing)}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/30 to-[#111827]" aria-hidden="true" />
          <header className="hero-v2-content absolute inset-0 flex items-end pb-14 sm:pb-20">
            <Container width="content" className="text-center">
              <h1 className="font-serif text-[clamp(2.4rem,1.5rem+3.6vw,4.75rem)] leading-[1.04] text-balance text-white">
                <span className="mb-5 block font-sans text-xs uppercase leading-normal tracking-eyebrow text-[#d4a574]">
                  {t.portfolio.filters[event.category]}
                </span>
                {event.venue ?? event.area}
              </h1>
              {event.venue && <p className="mt-4 text-white/75">{event.area}</p>}
              {phrase && <p className="mx-auto mt-4 max-w-[40ch] font-serif text-xl italic text-balance text-white/90">{phrase}</p>}
            </Container>
          </header>
        </section>
        <Section className="bg-background" aria-label={name}>
          <Container width="wide">
            <EventGallery photos={photos} />
            <p className="mt-10 text-center">
              <TextLink href={ROUTES[lang].portfolio}>{t.portfolio.backToAll}</TextLink>
            </p>
          </Container>
        </Section>
        <ContactSection />
        <Footer />
      </main>
    </>
  )
}
