"use client"

import { useCallback, useMemo, useState } from "react"
import Image from "next/image"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion"

import { cta } from "@/lib/cta"
import { EASE_SUAVE } from "@/lib/motion"
import { useI18n } from "@/components/i18n-provider"
import { Lightbox } from "@/components/lightbox"
import { PORTFOLIO_ITEMS, type GalleryItem } from "@/lib/portfolio-data"

const CATEGORIES = ["Todas", "Preboda", "Boda", "Postboda"] as const
type FilterCategory = (typeof CATEGORIES)[number]

/** Cuántas obras se ven antes de "Ver más": la sección deja de ser un muro. */
const INITIAL_VISIBLE = 6

/**
 * Ritmo editorial del grid (se repite cada 6 y llena exactamente 3 filas
 * de 3 columnas, sin huecos): alternar piezas altas y apaisadas rompe la
 * cuadrícula uniforme de tarjetas iguales.
 */
const LAYOUT = [
  "md:row-span-2",
  "",
  "",
  "md:col-span-2",
  "",
  "md:col-span-2",
] as const

/**
 * Ancho al que se pinta la foto, no el de la tarjeta: con object-cover, una
 * apaisada 3:2 en la pieza alta (37 rem) ocupa 56 rem aunque se recorte. En
 * móvil las filas miden 18 rem: 27 rem de foto, más que una pantalla estrecha.
 */
const MOBILE_SIZES = "(max-width: 767px) max(100vw, 27rem)"
const SIZES: Record<(typeof LAYOUT)[number], string> = {
  "md:row-span-2": `${MOBILE_SIZES}, 56rem`,
  "": `${MOBILE_SIZES}, 27rem`,
  "md:col-span-2": `${MOBILE_SIZES}, (max-width: 1280px) 66vw, 52rem`,
}

function PortfolioCard({
  item,
  index,
  onOpen,
}: {
  item: GalleryItem
  index: number
  onOpen: () => void
}) {
  const reduce = useReducedMotion()
  const { t } = useI18n()
  const span = LAYOUT[index % LAYOUT.length]

  return (
    <motion.article
      layout
      initial={reduce ? false : { opacity: 0, clipPath: "inset(12% 0 0 0 round 1rem)" }}
      animate={{ opacity: 1, clipPath: "inset(0% 0 0 0 round 1rem)" }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.7, ease: EASE_SUAVE, delay: (index % 3) * 0.06 }}
      className={`velo-foto group relative overflow-hidden rounded-2xl bg-secondary/40 shadow-lg ${span}`}
      itemScope
      itemType="https://schema.org/ImageObject"
    >
      <button
        type="button"
        data-alianzas={t.portfolio.enlarge}
        onClick={onOpen}
        className="foco-interior sobre-oscuro absolute inset-0 block h-full w-full cursor-zoom-in rounded-2xl text-left"
        aria-label={`${t.portfolio.enlarge}: ${item.alt}`}
      >
        <Image
          src={item.image}
          alt={item.alt}
          fill
          quality={85}
          className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.03]"
          sizes={SIZES[span]}
          itemProp="contentUrl"
        />
        <span
          className="absolute inset-0 bg-gradient-to-t from-[#0f1a2b]/85 via-[#0f1a2b]/40 via-30% to-transparent to-60%"
          aria-hidden="true"
        />
        <span className="hilo" aria-hidden="true" />
        <span className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
          <span>
            <span className="block text-[11px] font-medium uppercase tracking-eyebrow text-[#d4a574]">
              {t.portfolio.filters[item.category]}
            </span>
            <span className="mt-1 block font-serif text-lg leading-snug text-white sm:text-xl" itemProp="name">
              {item.place}
            </span>
            {item.description && (
              <span className="mt-0.5 block font-serif text-[15px] italic text-white/85" itemProp="description">
                {item.description}
              </span>
            )}
          </span>
        </span>
      </button>
    </motion.article>
  )
}

export function PortfolioSection({ published = [] }: { published?: GalleryItem[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterCategory>("Todas")
  const [expanded, setExpanded] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const { t, c } = useI18n()

  const items = useMemo<GalleryItem[]>(
    () => [
      ...published,
      ...PORTFOLIO_ITEMS.map(({ id, category, image }) => ({ id, category, image, ...c.portfolio[id] })),
    ],
    [published, c],
  )

  const filteredItems = useMemo(
    () => (activeFilter === "Todas" ? items : items.filter((item) => item.category === activeFilter)),
    [activeFilter, items],
  )

  const visibleItems = expanded ? filteredItems : filteredItems.slice(0, INITIAL_VISIBLE)
  const hidden = filteredItems.length - visibleItems.length

  const slides = useMemo(
    () => filteredItems.map((item) => ({ ...item, eyebrow: t.portfolio.filters[item.category], caption: item.place })),
    [filteredItems, t],
  )
  const close = useCallback(() => setOpen(null), [])

  return (
    <section
      id="portfolio"
      className="bg-background px-5 py-[clamp(3.75rem,7vw,6.5rem)] sm:px-8 lg:px-12"
      aria-label={t.portfolio.sectionAria}
      itemScope
      itemType="https://schema.org/ImageGallery"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col items-center gap-8 text-center sm:mb-14">
          <div>
            <p className="mb-5 text-xs uppercase tracking-eyebrow text-accent-ink">{t.portfolio.eyebrow}</p>
            <h2
              className="mx-auto max-w-[22ch] font-serif text-h2 leading-heading text-primary"
              itemProp="name"
            >
              {t.portfolio.title}
            </h2>
          </div>

          <LayoutGroup>
            <nav
              className="inline-flex flex-wrap justify-center gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-sm"
              aria-label={t.portfolio.filterAria}
            >
              {CATEGORIES.map((category) => {
                const active = activeFilter === category
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setActiveFilter(category)
                      setExpanded(false)
                    }}
                    aria-pressed={active}
                    className={`relative min-h-11 rounded-lg px-3.5 text-[13px] font-medium transition-colors duration-300 sm:px-5 sm:text-sm ${
                      active ? "text-[#1a365d]" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="filtro-activo"
                        className="absolute inset-0 rounded-lg bg-accent shadow-sm"
                        transition={{ type: "spring", duration: 0.5, bounce: 0 }}
                      />
                    )}
                    <span className="relative">{t.portfolio.filters[category]}</span>
                  </button>
                )
              })}
            </nav>
          </LayoutGroup>
        </div>

        <motion.div
          layout
          className="velo grid auto-rows-[18rem] grid-cols-1 gap-4 sm:gap-5 md:grid-flow-dense md:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item, index) => (
              <PortfolioCard
                key={item.id}
                item={item}
                index={index}
                onOpen={() => setOpen(index)}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {hidden > 0 && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className={cta({ variant: "outline" })}
            >
              {t.portfolio.seeMore(hidden)}
            </button>
          </div>
        )}
      </div>

      <Lightbox items={slides} index={open} onClose={close} onIndex={setOpen} />
    </section>
  )
}
