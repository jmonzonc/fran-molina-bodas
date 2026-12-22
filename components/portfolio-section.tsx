"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion"
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react"

import { useI18n } from "@/components/i18n-provider"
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
 * apaisada 3:2 en la pieza alta (37 rem) ocupa 56 rem aunque se recorte.
 */
const MOBILE_SIZES = "(max-width: 767px) 100vw"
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
      transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1], delay: (index % 3) * 0.06 }}
      className={`group relative min-h-[18rem] overflow-hidden rounded-2xl bg-secondary/40 shadow-lg ${span}`}
      itemScope
      itemType="https://schema.org/ImageObject"
    >
      <button
        type="button"
        onClick={onOpen}
        className="absolute inset-0 block h-full w-full cursor-zoom-in text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/60"
        aria-label={`${t.portfolio.enlarge}: ${item.alt}`}
      >
        <Image
          src={item.image}
          alt={item.alt}
          fill
          quality={85}
          className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.06]"
          sizes={SIZES[span]}
          itemProp="contentUrl"
        />
        <span
          className="absolute inset-0 bg-gradient-to-t from-[#0f1a2b]/85 via-[#0f1a2b]/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden="true"
        />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
          <span className="translate-y-1 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-y-0">
            <span className="block text-[11px] font-medium uppercase tracking-[0.22em] text-[#d4a574]">
              {t.portfolio.filters[item.category]}
            </span>
            <span className="mt-1 block font-serif text-lg leading-snug text-white sm:text-xl" itemProp="name">
              {item.place}
            </span>
            {item.description && (
              <span className="mt-0.5 block text-sm text-white/70" itemProp="description">
                {item.description}
              </span>
            )}
          </span>
          <span
            className="flex h-10 w-10 shrink-0 scale-75 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-500 group-hover:scale-100 group-hover:opacity-100"
            aria-hidden="true"
          >
            <Plus className="h-5 w-5" />
          </span>
        </span>
      </button>
    </motion.article>
  )
}

function Lightbox({
  items,
  index,
  onClose,
  onMove,
}: {
  items: GalleryItem[]
  index: number | null
  onClose: () => void
  onMove: (delta: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const startX = useRef<number | null>(null)
  const [direction, setDirection] = useState(0)
  const { t } = useI18n()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  const go = useCallback(
    (delta: number) => {
      setDirection(delta)
      onMove(delta)
    },
    [onMove],
  )

  useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1)
      if (e.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, go])

  const item = index !== null ? items[index] : null

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        startX.current = null
      }}
      className="lightbox-v2 m-0 h-[100dvh] max-h-none w-screen max-w-none bg-[#0f1a2b]/97 p-0 text-white backdrop:bg-[#0f1a2b]/80"
      aria-label={t.portfolio.galleryAria}
    >
      {item && (
        <div className="grid h-full grid-rows-[auto_1fr_auto]">
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <p className="tabular text-sm text-white/60">
              {(index ?? 0) + 1} / {items.length}
            </p>
            <button
              type="button"
              onClick={onClose}
              autoFocus
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              aria-label={t.portfolio.close}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative min-h-0 overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={item.id}
                custom={direction}
                className="absolute inset-0 px-4 sm:px-20"
                initial={{ opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    quality={90}
                    sizes="100vw"
                    className="object-contain"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 sm:flex"
              aria-label={t.portfolio.prev}
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 sm:flex"
              aria-label={t.portfolio.next}
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5 py-5 text-center sm:px-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#d4a574]">
              {t.portfolio.filters[item.category]}
            </p>
            <p className="mt-1 font-serif text-lg">{item.place}</p>
          </div>
        </div>
      )}
    </dialog>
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

  const move = useCallback(
    (delta: number) =>
      setOpen((i) =>
        i === null ? i : (i + delta + filteredItems.length) % filteredItems.length,
      ),
    [filteredItems.length],
  )

  return (
    <section
      id="portfolio"
      className="bg-background px-5 py-[clamp(3.75rem,7vw,6.5rem)] sm:px-8"
      aria-label={t.portfolio.sectionAria}
      itemScope
      itemType="https://schema.org/ImageGallery"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col items-center gap-8 text-center sm:mb-14">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.22em] text-accent-ink">{t.portfolio.eyebrow}</p>
            <h2
              className="mx-auto max-w-[22ch] font-serif text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1.08] text-balance text-primary"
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
                    className={`relative rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-300 sm:px-5 sm:text-sm ${
                      active ? "text-[#1a365d]" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="filtro-activo"
                        className="absolute inset-0 rounded-xl bg-accent shadow-md"
                        transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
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
          className="grid auto-rows-[16rem] grid-cols-1 gap-4 sm:auto-rows-[18rem] sm:gap-5 md:grid-flow-dense md:grid-cols-3"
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
              className="rounded-2xl border-2 border-accent/40 px-8 py-3.5 text-sm font-semibold uppercase tracking-wide text-accent-ink transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-[#1a365d]"
            >
              {t.portfolio.seeMore(hidden)}
            </button>
          </div>
        )}
      </div>

      <Lightbox
        items={filteredItems}
        index={open}
        onClose={() => setOpen(null)}
        onMove={move}
      />
    </section>
  )
}
