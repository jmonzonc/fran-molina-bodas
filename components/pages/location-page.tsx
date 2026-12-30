import type { Metadata } from "next"
import { Fragment } from "react"
import Link from "next/link"
import { Check, MapPin } from "lucide-react"

import { BUSINESS_INFO, SITE_URL, getWhatsAppLink } from "@/lib/config"
import type { LocationData, LocationKey } from "@/lib/locations"
import { LOCATION_KEYS, LOCATION_LABELS } from "@/lib/location-links"
import { OG_LOCALE, ROUTES, type Locale } from "@/lib/i18n/config"
import { getContent } from "@/lib/i18n/content"
import { portfolioById } from "@/lib/portfolio-data"
import { getPosts } from "@/lib/blog/posts"
import { cta } from "@/lib/cta"
import { offerPrice } from "@/lib/format"
import { faqSchema, webPageSchema, youtubeVideoSchema } from "@/lib/schema"
import { PostCards } from "@/components/blog/post-cards"
import { FaqItem } from "@/components/faq-item"
import { TextLink } from "@/components/text-link"
import { Container, Section } from "@/components/ui/container"
import { HeroVideo } from "@/components/hero-video"
import { LocationGallery } from "@/components/location-gallery"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"
import { RevealImage } from "@/components/servicios/reveal-image"
import { Spotlight } from "@/components/spotlight"
import { YouTubeFacade } from "@/components/youtube-facade"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

/**
 * Plantilla de las páginas de ubicación. Mismo lenguaje que /servicios:
 * hero con entrada por palabras, capítulos foto + texto, tarjetas con
 * spotlight (la central más ancha), FAQ con cabecera fija y el formulario
 * de contacto de la home.
 */

const UI: Record<Locale, {
  cta: string; allPortfolio: string; vatNote: string; from: string; ask: string; allServices: string; coverage: string
  faqEyebrow: string; faqTitle: string; faqMore: string; alsoIn: string; otherAreas: string; home: string; play: string
}> = {
  es: { cta: "Pedir disponibilidad", allPortfolio: "Ver todo el portfolio", vatNote: "Precios sin IVA.", from: "Desde", ask: "Consultar", allServices: "Ver todos los servicios y el Pack Completo", coverage: "Cobertura", faqEyebrow: "Preguntas frecuentes", faqTitle: "Lo que más nos preguntáis", faqMore: "¿Otra duda? Escríbeme", alsoIn: "También trabajo en", otherAreas: "Otras zonas", home: "Inicio", play: "Ver el vídeo" },
  ca: { cta: "Demanar disponibilitat", allPortfolio: "Veure tot el portfolio", vatNote: "Preus sense IVA.", from: "Des de", ask: "Consultar", allServices: "Veure tots els serveis i el Pack Complet", coverage: "Cobertura", faqEyebrow: "Preguntes freqüents", faqTitle: "El que més ens pregunteu", faqMore: "Un altre dubte? Escriu-me", alsoIn: "També treballo a", otherAreas: "Altres zones", home: "Inici", play: "Veure el vídeo" },
  en: { cta: "Check availability", allPortfolio: "See the full portfolio", vatNote: "Prices exclude VAT.", from: "From", ask: "Enquire", allServices: "See all services and the Complete Package", coverage: "Coverage", faqEyebrow: "FAQ", faqTitle: "What couples ask most", faqMore: "Another question? Write to me", alsoIn: "I also work in", otherAreas: "Other areas", home: "Home", play: "Watch the film" },
}

/** 1200×630 en public/: WhatsApp e Instagram descartan originales de varios MB. */
const OG_IMAGE: Record<LocationKey, string> = {
  tarragona: "/og-fotografo-bodas-tarragona.jpg",
  barcelona: "/og-fotografo-bodas-barcelona.jpg",
  girona: "/og-fotografo-bodas-girona.jpg",
  videoTarragona: "/og-video-boda-tarragona.jpg",
}

export function locationMetadata(d: LocationData): Metadata {
  const url = `${SITE_URL}/${d.slug}`
  const image = `${SITE_URL}${OG_IMAGE[d.key]}`
  return {
    title: { absolute: d.metaTitle },
    description: d.metaDescription,
    alternates: {
      canonical: url,
      languages: {
        es: `${SITE_URL}${ROUTES.es[d.key]}`,
        ca: `${SITE_URL}${ROUTES.ca[d.key]}`,
        en: `${SITE_URL}${ROUTES.en[d.key]}`,
        "x-default": `${SITE_URL}${ROUTES.es[d.key]}`,
      },
    },
    openGraph: {
      title: d.metaTitle,
      description: d.ogDescription,
      url,
      type: "website",
      locale: OG_LOCALE[d.lang],
      siteName: BUSINESS_INFO.name,
      images: [{ url: image, width: 1200, height: 630, alt: d.h1 }],
    },
    twitter: { card: "summary_large_image", title: d.metaTitle, description: d.ogDescription, images: [image] },
  }
}

function schemas(d: LocationData) {
  const url = `${SITE_URL}/${d.slug}`
  return [
    webPageSchema(d.key, d.lang, d.metaTitle, d.metaDescription),
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: d.schema.name,
      description: d.schema.description,
      serviceType: d.schema.serviceType,
      url,
      provider: { "@id": `${SITE_URL}/#business` },
      areaServed: d.schema.areaServed.map((name) => ({ "@type": "Place", name })),
      offers: d.offers.map((o) => ({
        "@type": "Offer",
        name: o.name,
        ...offerPrice(Number(o.price.replace(/\D/g, ""))),
      })),
    },
    faqSchema(d.faqs, d.lang),
    ...(d.videos ?? []).map((v) =>
      youtubeVideoSchema({ videoId: v.videoId, name: v.title, description: v.caption }),
    ),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: UI[d.lang].home, item: `${SITE_URL}${d.lang === "es" ? "" : ROUTES[d.lang].home}` },
        { "@type": "ListItem", position: 2, name: d.h1, item: url },
      ],
    },
  ]
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-eyebrow ${dark ? "text-[#d4a574]" : "text-accent-ink"}`}>
      <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
      {children}
    </p>
  )
}

function H2({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <h2 className={`mb-5 font-serif text-h2 leading-heading ${dark ? "text-white" : "text-primary"}`}>
      {children}
    </h2>
  )
}

export function LocationPage({ data: d }: { data: LocationData }) {
  const texts = getContent(d.lang).portfolio
  const photos = portfolioById(d.portfolioIds).map(({ id, category, image }) => ({ id, category, image, ...texts[id] }))
  const ui = UI[d.lang]
  const others = LOCATION_KEYS.filter((k) => k !== d.key).map((k) => ({ href: ROUTES[d.lang][k], label: LOCATION_LABELS[d.lang][k] }))

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas(d)) }} />

      <main itemScope itemType="https://schema.org/WebPage">
        {/* ═══ HERO ═══ */}
        <section data-alianzas="" className="hero-v2 sobre-oscuro relative h-[78svh] min-h-[540px] w-full overflow-hidden bg-[#0f1a2b]">
          <div className="hero-v2-media absolute inset-0">
            {d.heroVideo ? (
              <HeroVideo
                srcMp4={d.heroVideo}
                poster={d.heroImage}
                posterAlt={d.heroAlt}
                posterPosition={d.heroPosition}
                className="absolute inset-0"
              />
            ) : (
              <PortfolioImage
                photo={{ id: d.heroImage, image: d.heroImage, alt: d.heroAlt }}
                fill
                priority
                fetchPriority="high"
                quality={85}
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: d.heroPosition ?? "50% 40%" }}
              />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/35 to-[#111827]" aria-hidden="true" />

          <header className="hero-v2-content absolute inset-0 flex items-end pb-14 sm:pb-20">
            <Container width="content" className="text-center">
              <p className="hero-v2-fade mb-5 inline-flex items-center gap-2 text-xs uppercase tracking-eyebrow text-[#d4a574]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {d.eyebrow}
              </p>
              <h1 className="hero-words mb-5 font-serif text-[clamp(2.4rem,1.5rem+3.6vw,4.75rem)] leading-[1.04] text-balance text-white">
                {d.h1.split(" ").map((word, i, all) => (
                  <Fragment key={i}>
                    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                      <span className="hero-v2-word inline-block" style={{ ["--i" as string]: i }}>{word}</span>
                    </span>
                    {i < all.length - 1 && " "}
                  </Fragment>
                ))}
              </h1>
              <p className="hero-v2-fade mx-auto max-w-[56ch] text-white/75" style={{ ["--d" as string]: "0.6s" }}>
                {d.lede}
              </p>
              <div className="hero-v2-fade mt-8" style={{ ["--d" as string]: "0.8s" }}>
                <a href="#contacto" className={cta()}>
                  {ui.cta}
                </a>
              </div>
            </Container>
          </header>
        </section>

        {/* ═══ INTRO ═══ */}
        <Section className="bg-background">
          <Container width="wide">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <RevealImage src={d.introImage.src} alt={d.introImage.alt} className="h-[clamp(22rem,45vw,34rem)]" />
              <div>
                <Eyebrow>{d.city}</Eyebrow>
                <H2>{d.introTitle}</H2>
                <div className="space-y-4 leading-relaxed text-muted-foreground">
                  {d.intro.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </Section>

        {/* ═══ VÍDEOS (solo página de vídeo) ═══ */}
        {d.videos && (
          <Section className="sobre-oscuro bg-[#111827]">
            <Container width="wide">
              <H2 dark>{d.videosTitle}</H2>
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
                {d.videos.map((v) => (
                  <figure key={v.id}>
                    <YouTubeFacade videoId={v.videoId} title={v.title} id={v.id} label={ui.play} />
                    <figcaption className="mt-4 text-sm text-white/70">{v.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </Container>
          </Section>
        )}

        {/* ═══ PORTFOLIO ═══ */}
        {!d.videos && (
          <Section className="bg-lino">
            <Container width="wide">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <H2>{d.portfolioTitle}</H2>
                <TextLink href={ROUTES[d.lang].portfolio} className="mb-3 text-sm">
                  {ui.allPortfolio}
                </TextLink>
              </div>
              <LocationGallery photos={photos} />
            </Container>
          </Section>
        )}

        {/* ═══ SERVICIOS ═══ */}
        <Section id="servicios" className="scroll-mt-16 bg-background">
          <Container width="wide">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <H2>{d.offersTitle}</H2>
              <p className="text-muted-foreground">{d.offersIntro}</p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_1.45fr_1fr] lg:gap-7">
              {d.offers.map((o) => (
                <Spotlight
                  key={o.name}
                  className={`group flex flex-col rounded-3xl border p-6 sm:p-7 transition-[transform,box-shadow,border-color] duration-500 ease-suave hover:-translate-y-0.5 hover:shadow-2xl ${
                    o.featured
                      ? "sobre-oscuro border-[#d4a574]/50 bg-[#1a365d] text-white shadow-xl"
                      : "border-border bg-card shadow-md hover:border-accent/40"
                  }`}
                >
                  <h3 className={`mb-3 font-serif text-2xl leading-tight ${o.featured ? "text-white" : "text-primary"}`}>{o.name}</h3>
                  <p className={`flex-grow text-[15px] leading-relaxed ${o.featured ? "text-white/75" : "text-muted-foreground"}`}>{o.text}</p>
                  <div className={`mt-6 flex flex-wrap items-end justify-between gap-4 border-t pt-5 ${o.featured ? "border-white/10" : "border-border"}`}>
                    <p className="tabular">
                      <span className={`block text-xs uppercase tracking-[0.18em] ${o.featured ? "text-white/65" : "text-muted-foreground"}`}>{ui.from}</span>
                      <span className={`font-serif text-3xl ${o.featured ? "text-[#d4a574]" : "text-accent-ink"}`}>{o.price}</span>
                    </p>
                    <a
                      href={getWhatsAppLink(o.message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cta({ variant: o.featured ? "gold" : "outline", size: "sm" })}
                    >
                      {ui.ask}
                    </a>
                  </div>
                </Spotlight>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">{ui.vatNote}</p>
            <p className="mt-4 text-center">
              <TextLink href={ROUTES[d.lang].services} className="text-sm">
                {ui.allServices}
              </TextLink>
            </p>
          </Container>
        </Section>

        {/* ═══ ZONA ═══ */}
        <Section rhythm="tight" className="bg-[#1a365d]">
          <Container width="wide">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_2fr]">
              <div>
                <Eyebrow dark>{ui.coverage}</Eyebrow>
                <h2 className="font-serif text-[clamp(1.75rem,1.3rem+1.5vw,2.5rem)] leading-tight text-white">{d.areasTitle}</h2>
                <p className="mt-3 text-white/65">{d.areasText}</p>
              </div>
              <ul className="flex flex-wrap gap-2.5">
                {d.areas.map((a) => (
                  <li key={a} className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/85">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </Section>

        {/* ═══ FAQ ═══ */}
        <Section rhythm="loose" className="bg-background" aria-label={`${ui.faqEyebrow}: ${d.h1}`}>
          <Container width="wide">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <header className="lg:col-span-4">
                <div className="lg:sticky lg:top-32">
                  <Eyebrow>{ui.faqEyebrow}</Eyebrow>
                  <H2>{ui.faqTitle}</H2>
                  <TextLink href="#contacto">{ui.faqMore}</TextLink>
                </div>
              </header>
              <div className="divide-y divide-border lg:col-span-7 lg:col-start-6">
                {d.faqs.map((f) => (
                  <FaqItem key={f.question} group="faq-ubicacion" question={f.question} answer={f.answer} />
                ))}
              </div>
            </div>
          </Container>
        </Section>

        {/* ═══ BLOG ═══ */}
        {d.posts && (
          <Section className="bg-lino">
            <Container width="wide">
              <H2>Para organizar la boda</H2>
              <PostCards posts={getPosts(d.posts)} />
            </Container>
          </Section>
        )}

        {/* ═══ CONTACTO ═══ */}
        <ContactSection />

        {/* ═══ OTRAS ZONAS ═══ */}
        <nav aria-label={ui.otherAreas} className="sobre-oscuro border-t border-white/10 bg-[#111827] py-5">
          <Container width="wide" className="flex flex-wrap items-center justify-center gap-x-8 text-sm">
            <span className="flex items-center gap-2 text-white/65">
              <Check className="h-4 w-4 text-[#d4a574]" aria-hidden="true" />
              {ui.alsoIn}
            </span>
            {others.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-white/80 transition-colors duration-300 hover:text-[#d4a574]">
                {l.label}
              </Link>
            ))}
          </Container>
        </nav>

        <Footer />
      </main>
    </>
  )
}
