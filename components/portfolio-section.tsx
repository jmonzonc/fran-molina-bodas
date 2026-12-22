"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

import { cta } from "@/lib/cta"
import { EASE_SUAVE } from "@/lib/motion"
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
  total,
  onOpen,
}: {
  item: GalleryItem
  index: number
  total: number
  onOpen: (origin: { x: number; y: number }) => void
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
      className={`enfoque-foto group relative overflow-hidden rounded-2xl bg-secondary/40 shadow-lg ${span}`}
      itemScope
      itemType="https://schema.org/ImageObject"
    >
      <button
        type="button"
        data-visor
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect()
          // Con teclado clientX/Y son 0: el diafragma se abre desde el centro de la foto.
          const byPointer = e.detail > 0
          onOpen({
            x: byPointer ? e.clientX : box.left + box.width / 2,
            y: byPointer ? e.clientY : box.top + box.height / 2,
          })
        }}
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
        <span className="visor visor-foto" aria-hidden="true" />
        <span
          className="tabular absolute right-7 top-6 text-[11px] font-medium tracking-[0.12em] text-white opacity-0 transition-opacity duration-500 [text-shadow:0_1px_6px_rgb(0_0_0/0.6)] group-hover:opacity-100"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        <span className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
          <span>
            <span className="block text-[11px] font-medium uppercase tracking-eyebrow text-[#d4a574]">
              {t.portfolio.filters[item.category]}
            </span>
            <span className="mt-1 block font-serif text-lg leading-snug text-white sm:text-xl" itemProp="name">
              {item.place}
            </span>
            {item.description && (
              <span className="mt-0.5 block text-sm text-white/80" itemProp="description">
                {item.description}
              </span>
            )}
          </span>
        </span>
      </button>
    </motion.article>
  )
}

function Lightbox({
  items,
  index,
  origin,
  onClose,
  onMove,
}: {
  items: GalleryItem[]
  index: number | null
  origin: { x: number; y: number }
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

  const isOpen = index !== null
  useEffect(() => {
    if (!isOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = overflow
    }
  }, [isOpen])

  // Mientras el diafragma se cierra sigue a la vista la última foto.
  const [shown, setShown] = useState<number | null>(null)
  if (index !== null && index !== shown) setShown(index)
  const position = index ?? shown
  const item = position !== null ? (items[position] ?? null) : null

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
      data-lenis-prevent
      style={{ ["--ix" as string]: `${origin.x}px`, ["--iy" as string]: `${origin.y}px` }}
      className="lightbox-v2 sobre-oscuro m-0 touch-pan-y touch-pinch-zoom h-[100dvh] max-h-none w-screen max-w-none bg-[#0f1a2b] p-0 text-white "
      aria-label={t.portfolio.galleryAria}
    >
      {item && (
        <div className="grid h-full grid-rows-[auto_1fr_auto]">
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <p className="tabular text-sm text-white/70">
              {(position ?? 0) + 1} / {items.length}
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
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.45, ease: EASE_SUAVE }}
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

          <div className="flex items-center justify-between gap-3 px-5 py-5 text-center sm:justify-center sm:px-8">
            <button
              type="button"
              onClick={() => go(-1)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 active:bg-white/20 sm:hidden"
              aria-label={t.portfolio.prev}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div aria-live="polite">
            <p className="text-[11px] font-medium uppercase tracking-eyebrow text-[#d4a574]">
              {t.portfolio.filters[item.category]}
            </p>
            <p className="mt-1 font-serif text-lg leading-snug">{item.place}</p>
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 active:bg-white/20 sm:hidden"
              aria-label={t.portfolio.next}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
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
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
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
          className="enfoque grid auto-rows-[18rem] grid-cols-1 gap-4 sm:gap-5 md:grid-flow-dense md:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item, index) => (
              <PortfolioCard
                key={item.id}
                item={item}
                index={index}
                total={filteredItems.length}
                onOpen={(origin) => {
                  setOrigin(origin)
                  setOpen(index)
                }}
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

      <Lightbox
        items={filteredItems}
        index={open}
        origin={origin}
        onClose={() => setOpen(null)}
        onMove={move}
      />
    </section>
  )
}
