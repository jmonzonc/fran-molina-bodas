"use client"

import { useCallback, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

import { MOSAIC_GRID } from "@/lib/mosaic"
import type { EventCard } from "@/lib/portfolio-data"
import { useI18n } from "@/components/i18n-provider"
import { Lightbox } from "@/components/lightbox"
import { CategoryFilter, type FilterCategory } from "@/components/portfolio/category-filter"
import { PhotoCaption, PhotoCard } from "@/components/portfolio/photo-card"

/** Una tarjeta por evento. Los que tienen página propia enlazan a ella; el resto se abre en el visor. */
export function EventGrid({ events }: { events: EventCard[] }) {
  const [filter, setFilter] = useState<FilterCategory>("Todas")
  const [open, setOpen] = useState<{ event: EventCard; index: number } | null>(null)
  const { t } = useI18n()

  const shown = filter === "Todas" ? events : events.filter((event) => event.category === filter)
  const slides = useMemo(
    () =>
      (open?.event.photos ?? []).map((photo) => ({
        ...photo,
        eyebrow: t.portfolio.filters[photo.category],
        caption: photo.place,
      })),
    [open?.event, t],
  )
  const close = useCallback(() => setOpen((current) => current && { ...current, index: -1 }), [])

  return (
    <>
      <div className="mb-10 flex justify-center sm:mb-14">
        <CategoryFilter active={filter} onChange={setFilter} />
      </div>
      <motion.div layout className={MOSAIC_GRID}>
        <AnimatePresence mode="popLayout">
          {shown.map((event, index) => {
            const type = t.portfolio.filters[event.category]
            const count = t.portfolio.photoCount(event.count)
            return (
              <PhotoCard
                key={event.id}
                photo={event.cover}
                index={index}
                total={shown.length}
                label={`${type} · ${[event.title, event.area].filter(Boolean).join(", ")} (${count})`}
                cursor={t.portfolio.openEvent}
                href={event.href}
                onOpen={() => setOpen({ event, index: 0 })}
              >
                <PhotoCaption
                  eyebrow={type}
                  title={event.title}
                  note={event.cover.description}
                  detail={[event.area, count].filter(Boolean).join(" · ")}
                />
              </PhotoCard>
            )
          })}
        </AnimatePresence>
      </motion.div>
      <Lightbox
        items={slides}
        index={open && open.index >= 0 ? open.index : null}
        onClose={close}
        onIndex={(index) => setOpen((current) => current && { ...current, index })}
      />
    </>
  )
}
