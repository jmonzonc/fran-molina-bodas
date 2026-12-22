import type { Metadata } from "next"
import { Fragment } from "react"
import Image from "next/image"
import Link from "next/link"
import { Check, MapPin, Plus } from "lucide-react"

import { BUSINESS_INFO, SITE_URL, getWhatsAppLink } from "@/lib/config"
import type { LocationData, LocationKey } from "@/lib/locations"
import { LOCATION_KEYS, LOCATION_LABELS } from "@/lib/location-registry"
import { OG_LOCALE, ROUTES, homeAnchor, type Locale } from "@/lib/i18n/config"
import { portfolioById } from "@/lib/portfolio-data"
import { schemaPrice } from "@/lib/format"
import { faqSchema, youtubeVideoSchema } from "@/lib/schema"
import { Container, Section } from "@/components/ui/container"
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
  cta: string; allPortfolio: string; from: string; ask: string; allServices: string; coverage: string
  faqEyebrow: string; faqTitle: string; faqMore: string; alsoIn: string; otherAreas: string; home: string
}> = {
  es: { cta: "Pedir disponibilidad", allPortfolio: "Ver todo el portfolio", from: "Desde", ask: "Consultar", allServices: "Ver todos los servicios y el Pack Completo", coverage: "Cobertura", faqEyebrow: "Preguntas frecuentes", faqTitle: "Lo que más nos preguntáis", faqMore: "¿Otra duda? Escríbeme", alsoIn: "También trabajo en", otherAreas: "Otras zonas", home: "Inicio" },
  ca: { cta: "Demanar disponibilitat", allPortfolio: "Veure tot el portfolio", from: "Des de", ask: "Consultar", allServices: "Veure tots els serveis i el Pack Complet", coverage: "Cobertura", faqEyebrow: "Preguntes freqüents", faqTitle: "El que més ens pregunteu", faqMore: "Un altre dubte? Escriu-me", alsoIn: "També treballo a", otherAreas: "Altres zones", home: "Inici" },
  en: { cta: "Check availability", allPortfolio: "See the full portfolio", from: "From", ask: "Enquire", allServices: "See all services and the Complete Package", coverage: "Coverage", faqEyebrow: "FAQ", faqTitle: "What couples ask most", faqMore: "Another question? Write to me", alsoIn: "I also work in", otherAreas: "Other areas", home: "Home" },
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
        priceCurrency: "EUR",
        price: schemaPrice(Number(o.price.replace(/\D/g, ""))),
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
    <p className={`mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] ${dark ? "text-[#d4a574]" : "text-accent-ink"}`}>
      <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
      {children}
    </p>
  )
}

function H2({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <h2 className={`mb-5 font-serif text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1.06] text-balance ${dark ? "text-white" : "text-primary"}`}>
      {children}
    </h2>
  )
}

export function LocationPage({ data: d }: { data: LocationData }) {
  const photos = portfolioById(d.portfolioIds)
  const ui = UI[d.lang]
  const others = LOCATION_KEYS.filter((k) => k !== d.key).map((k) => ({ href: ROUTES[d.lang][k], label: LOCATION_LABELS[d.lang][k] }))

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas(d)) }} />

      <main itemScope itemType="https://schema.org/WebPage">
        {/* ═══ HERO ═══ */}
        <section className="hero-v2 relative h-[78svh] min-h-[540px] w-full overflow-hidden bg-[#0f1a2b]">
          <div className="hero-v2-media absolute inset-0">
            <Image
              src={d.heroImage}
              alt={d.heroAlt}
              fill
              priority
              fetchPriority="high"
              quality={85}
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: d.heroPosition ?? "50% 40%" }}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/35 to-[#111827]" aria-hidden="true" />

          <header className="hero-v2-content absolute inset-0 flex items-end pb-14 sm:pb-20">
            <Container width="content" className="text-center">
              <p className="hero-v2-fade mb-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#d4a574]">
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
              <a
                href="#contacto"
                className="hero-v2-fade group relative mt-8 inline-flex items-center overflow-hidden rounded-2xl bg-[#d4a574] px-8 py-4 text-sm font-semibold uppercase tracking-wide text-[#1a365d] shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5"
                style={{ ["--d" as string]: "0.8s" }}
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
                <span className="relative">{ui.cta}</span>
              </a>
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
          <Section className="bg-[#111827]">
            <Container width="wide">
              <H2 dark>{d.videosTitle}</H2>
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
                {d.videos.map((v) => (
                  <figure key={v.id}>
                    <YouTubeFacade videoId={v.videoId} title={v.title} id={v.id} />
                    <figcaption className="mt-4 text-sm text-white/60">{v.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </Container>
          </Section>
        )}

        {/* ═══ PORTFOLIO ═══ */}
        {!d.videos && (
          <Section className="bg-gradient-to-b from-secondary/20 to-background">
            <Container width="wide">
              <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <H2>{d.portfolioTitle}</H2>
                <Link
                  href={homeAnchor(d.lang, "portfolio")}
                  className="mb-5 text-sm font-medium text-accent-ink underline decoration-accent/30 underline-offset-[6px] transition-colors hover:decoration-accent"
                >
                  {ui.allPortfolio}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:h-[clamp(30rem,42vw,40rem)] lg:grid-cols-4 lg:grid-rows-2">
                {photos.map((p, i) => (
                  <figure
                    key={p.id}
                    className={`group relative overflow-hidden rounded-2xl bg-muted lg:h-auto ${
                      i === 0
                        ? "col-span-2 h-[clamp(18rem,60vw,28rem)] lg:row-span-2"
                        : i === 3
                          ? "col-span-2 h-[clamp(12rem,40vw,18rem)]"
                          : "h-[clamp(10rem,32vw,16rem)]"
                    }`}
                  >
                    <Image
                      src={p.image}
                      alt={p.alt}
                      fill
                      quality={85}
                      sizes={i === 0 || i === 3 ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
                      className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04]"
                    />
                  </figure>
                ))}
              </div>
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
                  className={`group flex flex-col rounded-3xl border p-6 sm:p-7 transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1.5 hover:shadow-2xl ${
                    o.featured
                      ? "border-[#d4a574]/50 bg-[#1a365d] text-white shadow-xl"
                      : "border-border bg-card shadow-md hover:border-accent/40"
                  }`}
                >
                  <h3 className={`mb-3 font-serif text-2xl leading-tight ${o.featured ? "text-white" : "text-primary"}`}>{o.name}</h3>
                  <p className={`flex-grow text-[15px] leading-relaxed ${o.featured ? "text-white/75" : "text-muted-foreground"}`}>{o.text}</p>
                  <div className={`mt-6 flex flex-wrap items-end justify-between gap-4 border-t pt-5 ${o.featured ? "border-white/10" : "border-border"}`}>
                    <p className="tabular">
                      <span className={`block text-xs uppercase tracking-[0.18em] ${o.featured ? "text-white/50" : "text-muted-foreground"}`}>{ui.from}</span>
                      <span className={`font-serif text-3xl ${o.featured ? "text-[#d4a574]" : "text-accent-ink"}`}>{o.price}</span>
                    </p>
                    <a
                      href={getWhatsAppLink(o.message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                        o.featured
                          ? "bg-[#d4a574] text-[#1a365d] hover:bg-[#e0b78c]"
                          : "border border-accent/40 text-accent-ink hover:bg-accent hover:text-[#1a365d]"
                      }`}
                    >
                      {ui.ask}
                    </a>
                  </div>
                </Spotlight>
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link
                href={ROUTES[d.lang].services}
                className="text-sm font-medium text-accent-ink underline decoration-accent/30 underline-offset-[6px] transition-colors hover:decoration-accent"
              >
                {ui.allServices}
              </Link>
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
                  <a
                    href="#contacto"
                    className="inline-flex items-center gap-2 font-medium text-accent-ink underline decoration-accent/30 underline-offset-[6px] transition-colors hover:decoration-accent"
                  >
                    {ui.faqMore}
                  </a>
                </div>
              </header>
              <div className="divide-y divide-border lg:col-span-7 lg:col-start-6">
                {d.faqs.map((f) => (
                  <details key={f.question} name="faq-ubicacion" className="faq group py-2">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left font-medium text-foreground transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
                      <h3 className="text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-snug">{f.question}</h3>
                      <Plus className="mt-1 h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                    </summary>
                    <p className="pb-7 pr-10 leading-[1.65] text-muted-foreground">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </Container>
        </Section>

        {/* ═══ CONTACTO ═══ */}
        <ContactSection />

        {/* ═══ OTRAS ZONAS ═══ */}
        <nav aria-label={ui.otherAreas} className="border-t border-white/10 bg-[#111827] py-8">
          <Container width="wide" className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm">
            <span className="flex items-center gap-2 text-white/50">
              <Check className="h-4 w-4 text-[#d4a574]" aria-hidden="true" />
              {ui.alsoIn}
            </span>
            {others.map((l) => (
              <Link key={l.href} href={l.href} className="text-white/80 transition-colors hover:text-[#d4a574]">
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
