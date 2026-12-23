"use client"

import { useCallback, useMemo, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"

import { cta } from "@/lib/cta"
import { ROUTES } from "@/lib/i18n/config"
import { MOSAIC_GRID } from "@/lib/mosaic"
import { PORTFOLIO_ITEMS, type GalleryItem } from "@/lib/portfolio-data"
import { useI18n } from "@/components/i18n-provider"
import { Lightbox } from "@/components/lightbox"
import { CategoryFilter, type FilterCategory } from "@/components/portfolio/category-filter"
import { PhotoCaption, PhotoCard } from "@/components/portfolio/photo-card"

/** La home enseña una muestra; el resto está en /portfolio. */
const VISIBLE = 6

/** `covers`: la portada de cada evento de Fran, una sola foto por evento. */
export function PortfolioSection({ covers = [] }: { covers?: GalleryItem[] }) {
  const [filter, setFilter] = useState<FilterCategory>("Todas")
  const [open, setOpen] = useState<number | null>(null)
  const { t, c, lang } = useI18n()

  const items = useMemo<GalleryItem[]>(() => {
    const all = [
      ...covers,
      ...PORTFOLIO_ITEMS.map(({ id, category, image }) => ({ id, category, image, ...c.portfolio[id] })),
    ]
    return (filter === "Todas" ? all : all.filter((item) => item.category === filter)).slice(0, VISIBLE)
  }, [covers, c, filter])

  const slides = useMemo(
    () => items.map((item) => ({ ...item, eyebrow: t.portfolio.filters[item.category], caption: item.place })),
    [items, t],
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
            <h2 className="mx-auto max-w-[22ch] font-serif text-h2 leading-heading text-primary" itemProp="name">
              {t.portfolio.title}
            </h2>
          </div>
          <CategoryFilter active={filter} onChange={setFilter} />
        </div>

        <motion.div layout className={MOSAIC_GRID}>
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <PhotoCard
                key={item.id}
                photo={item}
                index={index}
                total={items.length}
                label={`${t.portfolio.enlarge}: ${item.alt}`}
                cursor={t.portfolio.enlarge}
                onOpen={() => setOpen(index)}
              >
                <PhotoCaption
                  eyebrow={t.portfolio.filters[item.category]}
                  title={item.place}
                  note={item.description}
                />
              </PhotoCard>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-10 flex justify-center">
          <Link href={ROUTES[lang].portfolio} className={cta({ variant: "outline" })}>
            {t.portfolio.viewAll}
          </Link>
        </div>
      </div>

      <Lightbox items={slides} index={open} onClose={close} onIndex={setOpen} />
    </section>
  )
}
