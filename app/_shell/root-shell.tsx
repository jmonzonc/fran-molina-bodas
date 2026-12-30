import type { Metadata, Viewport } from "next"
import Script from "next/script"
import { ViewTransition } from "react"

import { Navbar } from "@/components/navbar"
import { CookieBanner } from "@/components/cookie-banner"
import { SmoothScroll } from "@/components/smooth-scroll"
import { ScrollProgress } from "@/components/scroll-progress"
import { RingsCursor } from "@/components/rings-cursor"
import { FloatingWhatsApp } from "@/components/floating-whatsapp"
import { LeadTracking } from "@/components/lead-tracking"
import {
  SITE_URL,
  BODA_COMPLETA,
  BUSINESS_INFO,
  BUSINESS_PROFILES,
  PHONE_DISPLAY,
  EMAIL,
  SOCIAL_LINKS,
  PRICE_LIST,
  DELIVERABLES,
  PACK_COMPLETO,
} from "@/lib/config"
import { BLOG_FEED } from "@/lib/blog/config"
import { offerPrice } from "@/lib/format"
import { IN_LANGUAGE } from "@/lib/schema"
import { I18nProvider } from "@/components/i18n-provider"
import { getContent } from "@/lib/i18n/content"
import { getDict } from "@/lib/i18n/dictionaries"
import { OG_LOCALE, ROUTES, languageAlternates, type Locale } from "@/lib/i18n/config"
import { FONT_VARIABLES } from "./fonts"
import "../globals.css"

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

/** PRE/v2 y previews: fuera del índice para no competir con producción. */
const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "1"

export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111827",
}

const esMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Fotógrafo y Videógrafo de Bodas en Tarragona | Fran Momarch",
    template: `%s | ${BUSINESS_INFO.name}`,
  },
  description:
    `Fotógrafo y videógrafo de bodas en Tarragona y Costa Daurada desde ${BUSINESS_INFO.foundedYear}. ` +
    `Preboda, boda completa, Same Day Edit y postboda. Pack Completo desde ${PACK_COMPLETO.price}.`,
  authors: [{ name: "Fran Momarch", url: SITE_URL }],
  creator: "Fran Momarch",
  publisher: BUSINESS_INFO.name,
  robots: {
    index: !NOINDEX,
    follow: !NOINDEX,
    googleBot: {
      index: !NOINDEX,
      follow: !NOINDEX,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: SITE_URL,
    siteName: BUSINESS_INFO.name,
    title:
      "Fotógrafo y Videógrafo de Bodas en Tarragona | Fran Momarch",
    description:
      "Fotógrafo y videógrafo de bodas premium en Tarragona y Costa Daurada. " +
      `Preboda, boda completa, postboda y same day edit. Pack completo desde ${PACK_COMPLETO.price}.`,
    images: [
      {
        url: `${SITE_URL}/og-fotografo-bodas-tarragona.jpg`,
        width: 1200,
        height: 630,
        alt: "Fran Momarch — Fotógrafo de bodas en Tarragona",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BUSINESS_INFO.name} | Fotógrafo y Videógrafo de Bodas en Tarragona`,
    description:
      "Fotografía y vídeo de bodas premium en Tarragona y Costa Daurada. " +
      "Estilo natural y elegante mediterráneo.",
    images: [`${SITE_URL}/og-fotografo-bodas-tarragona.jpg`],
  },
  alternates: {
    canonical: SITE_URL,
    languages: languageAlternates("home", SITE_URL),
  },
}

/**
 * Metadata del root layout por idioma. El castellano conserva exactamente
 * la de producción (más hreflang); catalán e inglés traducen título,
 * descripción y Open Graph y apuntan su canonical a /ca o /en.
 */
export function metadataFor(lang: Locale): Metadata {
  if (lang === "es") return esMetadata
  const t = getDict(lang)
  const url = `${SITE_URL}${ROUTES[lang].home}`
  return {
    ...esMetadata,
    title: { default: t.meta.homeTitle, template: `%s | ${BUSINESS_INFO.name}` },
    description: t.meta.homeDescription,
    openGraph: {
      ...esMetadata.openGraph,
      locale: OG_LOCALE[lang],
      url,
      title: t.meta.homeTitle,
      description: t.meta.homeDescription,
    },
    twitter: { ...esMetadata.twitter, title: t.meta.homeTitle, description: t.meta.homeDescription },
    alternates: { canonical: url, languages: languageAlternates("home", SITE_URL) },
  }
}

// ─── JSON-LD ──────────────────────────────────────────────────────────────────

/**
 * Helper de Offer. Evita repetir el bloque priceSpecification siete veces y
 * garantiza que el precio del schema y el de la UI salen del mismo número.
 */
function offer(name: string, description: string, amount: number) {
  return {
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      name,
      description,
    },
    ...offerPrice(amount),
  }
}

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Fran Momarch",
  jobTitle: "Fotógrafo y Videógrafo de Bodas",
  description:
    "Fotógrafo y videógrafo de bodas premium en Tarragona y la Costa Daurada. " +
    "Especializado en reportajes de estilo natural y cinematográfico desde 2018.",
  url: SITE_URL,
  email: EMAIL,
  telephone: PHONE_DISPLAY,
  sameAs: [
    SOCIAL_LINKS.instagram,
    SOCIAL_LINKS.facebook,
    SOCIAL_LINKS.youtube,
  ].filter(Boolean),
  knowsAbout: [
    "Fotografía de bodas",
    "Videografía de bodas",
    "Fotografía nupcial",
    "Same Day Edit",
    "Preboda",
    "Postboda",
  ],
  worksFor: { "@id": `${SITE_URL}/#business` },
  address: {
    "@type": "PostalAddress",
    addressLocality: BUSINESS_INFO.location.city,
    addressRegion: "Cataluña",
    addressCountry: BUSINESS_INFO.location.country,
  },
}

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": `${SITE_URL}/#business`,
  name: BUSINESS_INFO.name,
  description: BUSINESS_INFO.description,
  url: SITE_URL,
  telephone: PHONE_DISPLAY,
  email: EMAIL,
  logo: `${SITE_URL}/icon-512.png`,
  image: `${SITE_URL}/og-fotografo-bodas-tarragona.jpg`,
  priceRange: BUSINESS_INFO.priceRange,
  currenciesAccepted: "EUR",
  paymentAccepted: "Transferencia bancaria, tarjeta de crédito",
  areaServed: [
    "Tarragona",
    "Reus",
    "Salou",
    "Cambrils",
    "Valls",
    "Tortosa",
    "Barcelona",
    "Girona",
    "Cataluña",
    "Costa Daurada",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: BUSINESS_INFO.location.city,
    addressRegion: "Cataluña",
    addressCountry: BUSINESS_INFO.location.country,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: BUSINESS_INFO.coordinates.lat,
    longitude: BUSINESS_INFO.coordinates.lng,
  },
  sameAs: [
    SOCIAL_LINKS.instagram,
    SOCIAL_LINKS.facebook,
    SOCIAL_LINKS.youtube,
    BUSINESS_PROFILES.bodasNet,
    BUSINESS_PROFILES.googleMaps,
  ].filter(Boolean),
  founder: { "@id": `${SITE_URL}/#person` },
  employee: { "@id": `${SITE_URL}/#person` },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Paquetes de Fotografía de Bodas — Tarragona y Costa Daurada",
    itemListElement: [
      offer(
        "Preboda",
        `Sesión de preboda de 2-3 horas en ubicación elegida. Incluye ${DELIVERABLES.photosSession}+ fotos editadas profesionalmente y galería online privada descargable.`,
        PRICE_LIST.preboda,
      ),
      offer(
        "Boda — Solo foto",
        `Reportaje fotográfico del día completo (${DELIVERABLES.coverageHours}h+). Más de ${DELIVERABLES.photosWedding} fotos editadas y galería online privada descargable.`,
        PRICE_LIST.bodaFoto,
      ),
      offer(
        "Boda — Solo vídeo",
        `Vídeo cinematográfico del día completo (${DELIVERABLES.coverageHours}h+) con highlight reel y galería online privada descargable.`,
        PRICE_LIST.bodaVideo,
      ),
      offer(
        "Boda Completa",
        `Cobertura completa del día de la boda (${DELIVERABLES.coverageHours}h+) con fotografía y vídeo cinematográfico. Más de ${DELIVERABLES.photosWedding} fotos editadas y highlight reel. Ahorro de ${BODA_COMPLETA.savingsLabel} frente a contratar la cobertura de foto y la de vídeo por separado.`,
        BODA_COMPLETA.priceNumeric,
      ),
      offer(
        "Same Day Edit",
        "Vídeo cinematográfico editado y listo para proyectar el mismo día de la boda durante el banquete.",
        PRICE_LIST.sameDayEdit,
      ),
      offer(
        "Postboda",
        "Sesión artística post-ceremonia en ubicación especial de la Costa Daurada.",
        PRICE_LIST.postboda,
      ),
      offer(
        PACK_COMPLETO.name,
        `Preboda + Foto Boda + Vídeo Boda (${DELIVERABLES.coverageHours}h+) + Same Day Edit + Postboda. ${DELIVERABLES.photosWedding}+ fotos editadas, highlight reel y galería online privada descargable. Ahorro de ${PACK_COMPLETO.savingsLabel} frente a la contratación por separado.`,
        PACK_COMPLETO.priceNumeric,
      ),
    ],
  },
}

/** Mismo @id en los tres idiomas; en ca/en cambian solo los textos. */
function businessSchemaFor(lang: Locale) {
  if (lang === "es") return localBusinessSchema
  return {
    ...localBusinessSchema,
    description: getDict(lang).footer.description,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: getDict(lang).meta.servicesTitle,
      itemListElement: getContent(lang).pricing.map((row) =>
        offer(row.service, row.description, row.priceNumeric),
      ),
    },
  }
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: BUSINESS_INFO.shortName,
  alternateName: BUSINESS_INFO.name,
  description:
    "Web oficial de Fran Momarch, fotógrafo y videógrafo de bodas premium " +
    "en Tarragona y la Costa Daurada.",
  inLanguage: "es-ES",
  publisher: { "@id": `${SITE_URL}/#business` },
}

const HTML_LANG: Record<Locale, string> = { es: "es", ca: "ca", en: "en" }
// ─── Root Shell (un root layout por idioma lo envuelve) ───────────────────────

export function RootShell({
  lang,
  children,
}: {
  lang: Locale
  children: React.ReactNode
}) {
  return (
    <html lang={HTML_LANG[lang]} className={FONT_VARIABLES} data-scroll-behavior="smooth">
      <head>
        {/* Preconnect al origen de las imágenes y el vídeo: ahorra ~150 ms de
            handshake TLS antes de la primera petición del hero. */}
        <link
          rel="preconnect"
          href="https://clmmicwprzdhnkbeczoi.supabase.co"
          crossOrigin="anonymous"
        />

        {lang === "es" && (
          <link rel="alternate" type="application/rss+xml" title={`Blog de ${BUSINESS_INFO.shortName}`} href={`${SITE_URL}${BLOG_FEED}`} />
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              personSchema,
              businessSchemaFor(lang),
              { ...websiteSchema, inLanguage: IN_LANGUAGE[lang] },
            ]),
          }}
        />

        {/* Consent Mode v2 — DEBE ir antes de gtag.js */}
        {GA_ID && (
          <Script id="ga-consent-default" strategy="beforeInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                functionality_storage: 'granted',
                security_storage: 'granted',
                wait_for_update: 500
              });
              gtag('set', 'ads_data_redaction', true);
            `}
          </Script>
        )}
      </head>
      <body className="font-sans antialiased">
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                gtag('js', new Date());
                gtag('config', '${GA_ID}', {
                  anonymize_ip: true,
                  send_page_view: true
                });
              `}
            </Script>
          </>
        )}
        <I18nProvider lang={lang}>
          <a
            href="#contenido"
            data-salto
            className="fixed left-4 top-4 z-[110] -translate-y-24 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-primary shadow-xl transition-transform duration-300 focus:translate-y-0"
          >
            {getDict(lang).nav.skip}
          </a>
          <SmoothScroll />
          <ScrollProgress />
          <Navbar />
          <div id="contenido" tabIndex={-1} className="outline-none!">
            <ViewTransition name="pagina">{children}</ViewTransition>
          </div>
          <FloatingWhatsApp />
          <LeadTracking />
          <RingsCursor />
          <CookieBanner />
        </I18nProvider>
      </body>
    </html>
  )
}
