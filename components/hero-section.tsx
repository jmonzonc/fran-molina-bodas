import { Fragment } from "react"
import { BUSINESS_INFO } from "@/lib/config"
import type { Locale } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { Marca } from "@/components/marca"
import { cta } from "@/lib/cta"
import { HeroVideo } from "@/components/hero-video"

const HERO_VIDEO_MP4 = "./m/hero-loop.mp4"

const HERO_POSTER = "./m/hero-poster.jpg"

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
      data-alianzas=""
      className="hero-v2 sobre-oscuro relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-noche-2"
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
        className="hero-velo grano absolute! inset-0 bg-gradient-to-b from-black/35 via-black/35 to-black/70"
        aria-hidden="true"
      />

      <header className="hero-panel hero-v2-content relative z-10 flex flex-1 items-center justify-center pb-6 pt-24 sm:pt-28">
        <div className="hero-caja mx-auto w-full max-w-5xl px-5 text-center sm:px-8">
          <div className="hero-marca mb-8 sm:mb-10">
            <Marca className="hero-mono h-[clamp(7.5rem,15vw,12.5rem)]" />
            <Marca tipo="name" className="hero-v2-fade mt-7 h-[clamp(0.95rem,1.5vw,1.3rem)]" />
            <span className="sr-only">{BUSINESS_INFO.shortName}</span>
          </div>

          <h1
            className="hero-words mb-5 font-serif text-[clamp(2rem,1.3rem+2.6vw,3.9rem)] leading-[1.05] text-balance text-white sm:mb-7"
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
              className={cta({ size: "lg" })}
              aria-label={t.ctaPrimaryAria}
            >
              {t.ctaPrimary}
            </a>
            <a
              href="#portfolio"
              className={cta({ variant: "glass", size: "lg" })}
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
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <a
        href="#portfolio"
        className="hero-v2-fade relative z-10 mx-auto mb-6 flex flex-col items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-white/70 transition-colors duration-300 hover:text-white [@media(max-height:700px)]:hidden"
        style={{ ["--d" as string]: "1.3s" }}
        aria-label={t.discoverAria}
      >
        {t.discover}
        <span className="relative block h-12 w-px overflow-hidden bg-white/25" aria-hidden="true">
          <span className="hero-v2-scroll absolute inset-x-0 top-0 h-1/2 bg-accent" />
        </span>
      </a>
    </section>
  )
}
