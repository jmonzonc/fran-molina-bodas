import { Fragment } from "react"
import { BUSINESS_INFO } from "@/lib/config"
import type { Locale } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { HeroVideo } from "@/components/hero-video"

/**
 * ⚠️  URL firmada de Supabase: el token viaja en el bundle. Migrar a bucket
 * público o Vercel Blob y sustituir esta constante.
 */
const HERO_VIDEO_MP4 =
  "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/loop%20video.mp4?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzL2xvb3AgdmlkZW8ubXA0IiwiaWF0IjoxNzc1MjI4NTAzLCJleHAiOjIwOTA1ODg1MDN9.su-8GN2oqVOuv92gQCXwINxy2cClzQQKI6-FsAOUePs"

const HERO_POSTER = "/images/hero-poster.jpg"

/**
 * Hero v2 — mismo lenguaje (vídeo a pantalla completa, Playfair, dorado),
 * con una entrada cinematográfica y respuesta al scroll:
 *
 * - El titular entra palabra a palabra desde una máscara (CSS, sin JS).
 * - El poster se asienta con un Ken Burns corto; sigue siendo el LCP y es
 *   visible desde el primer frame.
 * - Al bajar, el contenido se eleva y se desvanece y la imagen se acerca
 *   un poco (CSS scroll-driven: sin listeners; sin soporte, queda fijo).
 *
 * Server Component: el único JS es el del vídeo (HeroVideo).
 */
export function HeroSection({ lang }: { lang: Locale }) {
  const t = getDict(lang).hero
  const words = t.tagline.split(" ")

  return (
    <section
      className="hero-v2 relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#0f1a2b]"
      aria-label={t.sectionAria}
      itemScope
      itemType="https://schema.org/WPHeader"
    >
      <div className="hero-v2-media absolute inset-0">
        <HeroVideo
          srcMp4={HERO_VIDEO_MP4}
          poster={HERO_POSTER}
          posterAlt={t.posterAlt}
          posterPosition="center 32%"
          className="absolute inset-0"
        />
      </div>

      <div
        className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/40 to-black/75"
        aria-hidden="true"
      />

      <header className="hero-v2-content relative z-10 flex flex-1 items-center justify-center pb-6 pt-24 sm:pt-28">
        <div className="mx-auto w-full max-w-5xl px-5 text-center sm:px-8">
          <p className="hero-v2-fade mb-6 text-[13px] font-medium uppercase tracking-[0.28em] text-[#d4a574]">
            {BUSINESS_INFO.shortName}
          </p>

          <h1
            className="hero-words mb-6 font-serif text-[clamp(2.1rem,1.2rem+4.2vw,5.25rem)] leading-[1.05] text-balance text-white sm:mb-7"
            itemProp="headline"
          >
            {words.map((word, i) => (
              <Fragment key={i}>
                <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <span className="hero-v2-word inline-block" style={{ ["--i" as string]: i }}>
                    {word}
                  </span>
                </span>
                {i < words.length - 1 && " "}
              </Fragment>
            ))}
          </h1>

          <p
            className="hero-v2-fade mx-auto mb-8 max-w-[44ch] sm:mb-10 font-serif text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] italic text-white/85"
            itemProp="description"
            style={{ ["--d" as string]: "0.75s" }}
          >
            {t.subtitle}
          </p>

          <div
            className="hero-v2-fade flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
            style={{ ["--d" as string]: "0.9s" }}
          >
            <a
              href="#contacto"
              className="group relative inline-flex h-14 items-center overflow-hidden rounded-2xl bg-[#d4a574] px-9 text-sm font-semibold uppercase tracking-wide text-[#1a365d] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:translate-y-0 sm:text-base"
              aria-label={t.ctaPrimaryAria}
            >
              <span
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                aria-hidden="true"
              />
              <span className="relative">{t.ctaPrimary}</span>
            </a>
            <a
              href="#portfolio"
              className="inline-flex h-14 items-center rounded-2xl border border-white/35 px-8 text-sm font-medium uppercase tracking-wide text-white backdrop-blur-sm transition-colors duration-300 hover:border-white hover:bg-white/10 sm:text-base"
            >
              {t.ctaSecondary}
            </a>
          </div>

          <ul
            className="hero-v2-fade mt-8 flex flex-wrap sm:mt-10 items-center justify-center gap-x-6 gap-y-2 text-[13px] text-white/70"
            style={{ ["--d" as string]: "1.05s" }}
          >
            {t.facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#d4a574]" aria-hidden="true" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <a
        href="#portfolio"
        className="hero-v2-fade relative z-10 mx-auto mb-6 flex flex-col items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-white/70 transition-colors hover:text-white [@media(max-height:700px)]:hidden"
        style={{ ["--d" as string]: "1.3s" }}
        aria-label={t.discoverAria}
      >
        {t.discover}
        <span className="relative block h-12 w-px overflow-hidden bg-white/25" aria-hidden="true">
          <span className="hero-v2-scroll absolute inset-x-0 top-0 h-1/2 bg-[#d4a574]" />
        </span>
      </a>
    </section>
  )
}
