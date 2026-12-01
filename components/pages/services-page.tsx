import { Fragment } from "react"
import Image from "next/image"
import Link from "next/link"
import { Check, Clock, Images, Film, Heart, Sparkles } from "lucide-react"

import {
  SITE_URL,
  ATOMIC_PRICES,
  BODA_COMPLETA,
  BUSINESS_INFO,
  DELIVERABLES,
  SERVICES,
  PACK_COMPLETO,
  WHATSAPP_MESSAGES,
  getWhatsAppLink,
} from "@/lib/config"
import { schemaPrice } from "@/lib/format"
import type { Locale } from "@/lib/i18n/config"
import { ROUTES, homeAnchor } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { getContent } from "@/lib/i18n/content"
import { Container, Section } from "@/components/ui/container"
import { Footer } from "@/components/footer"
import { YouTubeFacade } from "@/components/youtube-facade"
import { ServiciosSubnav } from "@/components/servicios/subnav"
import { RevealImage } from "@/components/servicios/reveal-image"
import { ProcessSection } from "@/components/process-section"
import { FaqSection } from "@/components/faq-section"
import { ContactSection } from "@/components/contact-section"
import { Spotlight } from "@/components/spotlight"

/**
 * /servicios v2 — mismo lenguaje visual que la home (azul noche, dorado,
 * Playfair) reorganizado como un recorrido cronológico:
 *
 *   hero → índice fijo → 01 Preboda → 02 La boda (foto / vídeo / completa
 *   + ceremonia editada) → 03 Same Day Edit → 04 Postboda → Pack Completo
 *   → proceso → FAQ → contacto
 *
 * - Importes siempre desde lib/config (ATOMIC_PRICES + createBundle).
 * - Vídeos como fachada <details> con miniatura <img> nativa: la versión
 *   anterior pasaba i.ytimg.com por next/image y Vercel respondía 400
 *   (INVALID_IMAGE_OPTIMIZE_REQUEST): miniaturas rotas.
 * - Se elimina "Lo que recibiréis" (repetía la boda) y el CTA verde final
 *   (fuera de paleta): el cierre es el mismo bloque de contacto de la home.
 */

// ─── JSON-LD ─────────────────────────────────────────────────

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Servicios de Fotografía y Vídeo de Bodas — Fran Momarch",
  description:
    "Servicios profesionales de fotografía y videografía de bodas en Tarragona y Cataluña. Preboda, boda completa con foto y vídeo, same day edit, postboda y pack completo.",
  provider: { "@id": `${SITE_URL}/#business` },
  areaServed: {
    "@type": "AdministrativeArea",
    name: "Cataluña",
  },
  serviceType: "Fotografía y videografía de bodas",
  offers: [
    ...SERVICES.map((s) => ({
      "@type": "Offer",
      name: s.name,
      description: s.description,
      price: schemaPrice(s.priceNumeric),
      priceCurrency: "EUR",
    })),
    {
      "@type": "Offer",
      name: PACK_COMPLETO.name,
      description: `${PACK_COMPLETO.description} Ahorro de ${PACK_COMPLETO.savingsLabel} frente a contratar cada servicio por separado.`,
      price: schemaPrice(PACK_COMPLETO.priceNumeric),
      priceCurrency: "EUR",
    },
  ],
}

function breadcrumbSchema(lang: Locale) {
  const t = getDict(lang).serviciosPage
  const home = ROUTES[lang].home === "/" ? SITE_URL : `${SITE_URL}${ROUTES[lang].home}`
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.breadcrumbHome, item: home },
      { "@type": "ListItem", position: 2, name: t.breadcrumbHere, item: `${SITE_URL}${ROUTES[lang].services}` },
    ],
  }
}

const sameDayEditVideoSchema = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "Ejemplo de Same Day Edit — Fran Momarch Bodas",
  description:
    "Ejemplo real de un Same Day Edit: resumen editado el mismo día de la boda para proyectar durante el banquete, con los momentos vividos horas antes.",
  thumbnailUrl: "https://i.ytimg.com/vi/VqVdUwGVQMg/maxresdefault.jpg",
  uploadDate: "2026-03-23",
  embedUrl: "https://www.youtube.com/embed/VqVdUwGVQMg",
  contentUrl: "https://www.youtube.com/watch?v=VqVdUwGVQMg",
  publisher: { "@id": `${SITE_URL}/#business` },
}

const ceremoniaVideoSchema = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: "Ejemplo de ceremonia editada — Fran Momarch Bodas",
  description:
    "Ejemplo real de una ceremonia de boda completamente editada, entregada en la galería online privada de los novios.",
  thumbnailUrl: "https://i.ytimg.com/vi/n5mSVcUFwcM/maxresdefault.jpg",
  uploadDate: "2026-03-23",
  embedUrl: "https://www.youtube.com/embed/n5mSVcUFwcM",
  contentUrl: "https://www.youtube.com/watch?v=n5mSVcUFwcM",
  publisher: { "@id": `${SITE_URL}/#business` },
}

// ─── IMÁGENES ────────────────────────────────────────────────
// ⚠️  URLs firmadas de Supabase con token embebido en el bundle.
// Migrar a bucket público y pre-redimensionar a 2560 px.

const IMAGES = {
  hero: "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_09_27%20BODA%20BERTA&SANTI%20006384.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDlfMjcgQk9EQSBCRVJUQSZTQU5USSAwMDYzODQuSlBHIiwiaWF0IjoxNzc0MzgwMDcwLCJleHAiOjIwODk3NDAwNzB9.Qysf3DS2sKpoW13L03lk5vRWkU7yrM9W31ddpWk5Ru0",
  preboda:
    "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/AN4A5940.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzL0FONEE1OTQwLkpQRyIsImlhdCI6MTc3NDM4MDI1OSwiZXhwIjoyMDg5NzQwMjU5fQ.-BgV8OUWYqlnNJfwpaK467zNhcDwsWfvBvCvxD1NZYs",
  boda: "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_05_10_ANGELA&ANGEL%202081.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDVfMTBfQU5HRUxBJkFOR0VMIDIwODEuSlBHIiwiaWF0IjoxNzc0MzA0MzgxLCJleHAiOjIwODk2NjQzODF9.BlvlBjCPkwHh80JfMZlQlB-ASsnK0kfHhe0tYM2wgHA",
  postboda:
    "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/4.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzQuSlBHIiwiaWF0IjoxNzc1NjcxNzMyLCJleHAiOjIwOTEwMzE3MzJ9.DTiLk2R8b7k683nZxbOOI2LjV2yeDNQjkuDJPApZRhM",
}

// ─── PIEZAS ──────────────────────────────────────────────────

const SUBNAV_IDS = ["preboda", "boda", "same-day-edit", "postboda", "pack-completo"] as const

function Capitulo({ n, children, dark = false }: { n: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] ${dark ? "text-[#d4a574]" : "text-accent"}`}>
      <span className="font-serif text-2xl normal-case tracking-normal">{n}</span>
      <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
      {children}
    </p>
  )
}

function Titulo({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <h2 className={`mb-5 font-serif text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1.06] text-balance ${dark ? "text-white" : "text-primary"}`}>
      {children}
    </h2>
  )
}

function Incluye({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="mt-7 grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className={`flex items-start gap-3 text-[15px] ${dark ? "text-white/80" : "text-foreground/80"}`}>
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#d4a574]/15 text-[#d4a574]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          {item}
        </li>
      ))}
    </ul>
  )
}

function PrecioCta({
  price,
  message,
  label,
  from,
  dark = false,
}: {
  price: string
  message: string
  label: string
  from: string
  dark?: boolean
}) {
  return (
    <div className={`mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 border-t pt-7 ${dark ? "border-white/10" : "border-border"}`}>
      <p className="tabular">
        <span className={`block text-xs uppercase tracking-[0.18em] ${dark ? "text-white/50" : "text-muted-foreground"}`}>{from}</span>
        <span className="font-serif text-4xl text-[#d4a574]">{price}</span>
      </p>
      <a
        href={getWhatsAppLink(message)}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative inline-flex h-13 items-center overflow-hidden rounded-2xl bg-[#d4a574] px-7 py-4 text-sm font-semibold uppercase tracking-wide text-[#1a365d] shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5"
      >
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
        <span className="relative">{label}</span>
      </a>
    </div>
  )
}

const OPCIONES_ICONS = [Images, Film, Heart] as const
const OPCIONES_KEYS = ["bodaFoto", "bodaVideo", "bodaCompleta"] as const

// ─── PÁGINA ──────────────────────────────────────────────────

export function ServicesPage({ lang }: { lang: Locale }) {
  const t = getDict(lang).serviciosPage
  const c = getContent(lang)
  const [preboda, , postboda] = c.services
  const PACK_COMPLETO = c.pack
  const money = c.money
  const SUBNAV = SUBNAV_IDS.map((id, i) => ({ id, label: t.subnav[i] }))
  const OPCIONES_BODA = t.boda.options.map((op, i) => ({
    name: op.name,
    text: typeof op.text === "function" ? op.text(c.bodaCompleta.savingsLabel) : op.text,
    icon: OPCIONES_ICONS[i],
    price: i === 0 ? money(ATOMIC_PRICES.bodaFoto) : i === 1 ? money(ATOMIC_PRICES.bodaVideo) : c.bodaCompleta.price,
    message: c.whatsapp[OPCIONES_KEYS[i]],
    featured: i === 2,
  }))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            serviceSchema,
            breadcrumbSchema(lang),
            sameDayEditVideoSchema,
            ceremoniaVideoSchema,
          ]),
        }}
      />

      <main itemScope itemType="https://schema.org/WebPage">
        {/* ═══ HERO ═══ */}
        <section className="hero-v2 relative h-[72svh] min-h-[520px] w-full overflow-hidden bg-[#0f1a2b]">
          <div className="hero-v2-media absolute inset-0">
            <Image
              src={IMAGES.hero}
              alt={t.heroAlt}
              fill
              priority
              fetchPriority="high"
              quality={85}
              sizes="100vw"
              className="object-cover object-[50%_22%]"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/40 to-[#111827]" aria-hidden="true" />

          <header className="hero-v2-content absolute inset-0 flex items-end pb-14 sm:pb-20">
            <Container width="content" className="text-center">
              <h1 className="hero-words mb-5 font-serif text-[clamp(2.4rem,1.5rem+3.6vw,4.75rem)] leading-[1.04] text-balance text-white">
                {t.title.split(" ").map((word, i, all) => (
                  <Fragment key={i}>
                    <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                      <span className="hero-v2-word inline-block" style={{ ["--i" as string]: i }}>{word}</span>
                    </span>
                    {i < all.length - 1 && " "}
                  </Fragment>
                ))}
              </h1>
              <p className="hero-v2-fade mx-auto max-w-[52ch] text-white/75" style={{ ["--d" as string]: "0.6s" }}>
                {t.intro}
              </p>
            </Container>
          </header>
        </section>

        <ServiciosSubnav items={SUBNAV} label={t.subnavAria} />

        {/* ═══ 01 PREBODA ═══ */}
        <Section id="preboda" className="scroll-mt-16 bg-background">
          <Container width="wide">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <RevealImage src={IMAGES.preboda} alt={t.preboda.alt} className="h-[clamp(22rem,45vw,36rem)]" />
              <div>
                <Capitulo n="01">{t.preboda.eyebrow}</Capitulo>
                <Titulo>{t.preboda.title}</Titulo>
                <div className="space-y-3 leading-relaxed text-muted-foreground">
                  <p>
                    {t.preboda.p1}{" "}
                    <strong className="font-medium text-foreground">{t.preboda.p1strong}</strong>
                  </p>
                  <p>
                    {t.preboda.p2}
                  </p>
                </div>
                <Incluye items={preboda.features} />
                <PrecioCta from={t.from} price={money(ATOMIC_PRICES.preboda)} message={c.whatsapp.preboda} label={t.preboda.cta} />
              </div>
            </div>
          </Container>
        </Section>

        {/* ═══ 02 LA BODA ═══ */}
        <Section id="boda" className="scroll-mt-16 bg-gradient-to-b from-secondary/20 to-background">
          <Container width="wide">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="lg:order-2">
                <RevealImage src={IMAGES.boda} alt={t.boda.alt} className="h-[clamp(22rem,45vw,36rem)]" />
              </div>
              <div className="lg:order-1">
                <Capitulo n="02">{t.boda.eyebrow}</Capitulo>
                <Titulo>{t.boda.title}</Titulo>
                <div className="space-y-3 leading-relaxed text-muted-foreground">
                  <p>
                    {t.boda.p1}
                  </p>
                  <p>
                    {t.boda.p2}{" "}
                    <strong className="font-medium text-foreground">{t.boda.p2strong}</strong>
                  </p>
                </div>
                <ul className="mt-7 grid grid-cols-2 gap-4 text-sm">
                  <li className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm">
                    <Clock className="h-5 w-5 shrink-0 text-[#d4a574]" aria-hidden="true" />
                    {t.boda.preview}
                  </li>
                  <li className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm">
                    <Sparkles className="h-5 w-5 shrink-0 text-[#d4a574]" aria-hidden="true" />
                    {t.boda.gallery}
                  </li>
                </ul>
              </div>
            </div>

            {/* Opciones */}
            <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {OPCIONES_BODA.map((op) => {
                const Icon = op.icon
                return (
                  <Spotlight
                    key={op.name}
                    className={`group flex flex-col rounded-3xl border p-6 sm:p-7 ${op.featured ? "sm:col-span-2 lg:col-span-1" : ""} transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-1.5 hover:shadow-2xl ${
                      op.featured
                        ? "border-[#d4a574]/50 bg-[#1a365d] text-white shadow-xl"
                        : "border-border bg-card shadow-md hover:border-accent/40"
                    }`}
                  >
                    {op.featured && (
                      <span className="mb-4 w-fit rounded-full bg-[#d4a574] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1a365d]">
                        {t.boda.recommended}
                      </span>
                    )}
                    <Icon className="mb-4 h-8 w-8 text-[#d4a574] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" strokeWidth={1.5} aria-hidden="true" />
                    <h3 className={`font-serif text-2xl ${op.featured ? "text-white" : "text-primary"}`}>{op.name}</h3>
                    <p className={`mt-2 flex-1 text-sm leading-relaxed ${op.featured ? "text-white/70" : "text-muted-foreground"}`}>{op.text}</p>
                    <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                      <p className="tabular">
                        <span className={`block text-[11px] uppercase tracking-[0.18em] ${op.featured ? "text-white/50" : "text-muted-foreground"}`}>{t.from}</span>
                        <span className="font-serif text-3xl text-[#d4a574]">{op.price}</span>
                        {op.featured && (
                          <span className="ml-2 text-sm text-white/40 line-through">{c.bodaCompleta.individualTotalLabel}</span>
                        )}
                      </p>
                      <a
                        href={getWhatsAppLink(op.message)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
                          op.featured
                            ? "bg-[#d4a574] text-[#1a365d] hover:bg-[#dfb88d]"
                            : "border-2 border-accent/40 text-accent hover:border-accent hover:bg-accent hover:text-[#1a365d]"
                        }`}
                      >
                        {t.boda.ask}
                      </a>
                    </div>
                  </Spotlight>
                )
              })}
            </div>

            {/* Ceremonia editada */}
            <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
              <div>
                <p className="mb-3 text-xs uppercase tracking-[0.22em] text-accent">{t.boda.ceremonyEyebrow}</p>
                <h3 className="mb-4 font-serif text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] leading-tight text-primary">
                  {t.boda.ceremonyTitle}
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {t.boda.ceremonyText}
                </p>
              </div>
              <YouTubeFacade videoId="n5mSVcUFwcM" title={t.boda.ceremonyVideo} id="video-ceremonia" label={t.boda.ceremonyLabel} />
            </div>
          </Container>
        </Section>

        {/* ═══ 03 SAME DAY EDIT ═══ */}
        <Section id="same-day-edit" className="scroll-mt-16 bg-[#111827]">
          <Container width="wide">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
              <div>
                <Capitulo n="03" dark>{t.sde.eyebrow}</Capitulo>
                <Titulo dark>{t.sde.title}</Titulo>
                <div className="space-y-3 leading-relaxed text-white/70">
                  <p>
                    {t.sde.p1}{" "}
                    <strong className="font-medium text-white">{t.sde.p1strong}</strong>
                  </p>
                  <p>
                    {t.sde.p2}
                  </p>
                </div>
                <PrecioCta dark from={t.from} price={money(ATOMIC_PRICES.sameDayEdit)} message={c.whatsapp.sameDayEdit} label={t.sde.cta} />
              </div>
              <YouTubeFacade videoId="VqVdUwGVQMg" title={t.sde.video} id="video-same-day-edit" label={t.sde.label} />
            </div>
          </Container>
        </Section>

        {/* ═══ 04 POSTBODA ═══ */}
        <Section id="postboda" className="scroll-mt-16 bg-background">
          <Container width="wide">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <RevealImage src={IMAGES.postboda} alt={t.postboda.alt} className="h-[clamp(22rem,45vw,36rem)]" />
              <div>
                <Capitulo n="04">{t.postboda.eyebrow}</Capitulo>
                <Titulo>{t.postboda.title}</Titulo>
                <div className="space-y-3 leading-relaxed text-muted-foreground">
                  <p>
                    {t.postboda.p1}{" "}
                    <strong className="font-medium text-foreground">{t.postboda.p1strong}</strong>
                  </p>
                  <p>{t.postboda.p2}</p>
                </div>
                <Incluye items={postboda.features} />
                <PrecioCta from={t.from} price={money(ATOMIC_PRICES.postboda)} message={c.whatsapp.postboda} label={t.postboda.cta} />
              </div>
            </div>
          </Container>
        </Section>

        {/* ═══ PACK COMPLETO ═══ */}
        <section id="pack-completo" className="scroll-mt-16 relative overflow-hidden bg-[#1a365d] py-[clamp(3.75rem,7vw,6.5rem)]">
          <div className="pointer-events-none absolute -left-40 top-0 h-[30rem] w-[30rem] rounded-full bg-[#d4a574]/10 blur-3xl" aria-hidden="true" />
          <Container width="content" className="relative">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
              <div>
                <span className="mb-5 inline-block rounded-full bg-[#d4a574] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#1a365d]">
                  {t.pack.badge}
                </span>
                <h2 className="mb-4 font-serif text-[clamp(2rem,1.5rem+2.4vw,3.5rem)] leading-[1.06] text-white">{PACK_COMPLETO.name}</h2>
                <p className="mb-8 max-w-[48ch] text-lg leading-relaxed text-white/70">{PACK_COMPLETO.description}</p>

                {/* Comparativa visual: por separado vs pack */}
                <div className="space-y-3" aria-label={t.pack.compareAria}>
                  <div>
                    <div className="mb-1.5 flex justify-between text-sm text-white/60">
                      <span>{t.pack.separately}</span>
                      <span className="tabular line-through">{PACK_COMPLETO.individualTotalLabel}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/15" />
                  </div>
                  <div>
                    <div className="mb-1.5 flex justify-between text-sm text-white">
                      <span>{PACK_COMPLETO.name}</span>
                      <span className="tabular font-semibold text-[#d4a574]">{PACK_COMPLETO.price}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-[#d4a574]"
                        style={{ width: `${Math.round((PACK_COMPLETO.priceNumeric / PACK_COMPLETO.individualTotal) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <p className="pt-1 text-sm font-medium text-emerald-300">{t.pack.youSave(PACK_COMPLETO.savingsLabel)}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm sm:p-9">
                <p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-white/60">{t.pack.includes}</p>
                <Incluye dark items={PACK_COMPLETO.features} />
                <a
                  href={getWhatsAppLink(PACK_COMPLETO.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative mt-9 flex h-14 items-center justify-center overflow-hidden rounded-2xl bg-[#d4a574] text-base font-semibold uppercase tracking-wide text-[#1a365d] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" aria-hidden="true" />
                  <span className="relative">{t.pack.cta}</span>
                </a>
                <p className="mt-4 text-center text-sm text-white/50">
                  {t.pack.compare}{" "}
                  <Link href={homeAnchor(lang, "precios")} className="text-[#d4a574] underline-offset-4 hover:underline">
                    {t.pack.compareLink}
                  </Link>
                </p>
              </div>
            </div>
          </Container>
        </section>

        <ProcessSection />
        <FaqSection lang={lang} />
        <ContactSection />
        <Footer />
      </main>
    </>
  )
}
