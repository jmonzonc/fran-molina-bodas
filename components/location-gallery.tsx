"use client"

import { useCallback, useState } from "react"

import type { GalleryItem } from "@/lib/portfolio-data"
import { useI18n } from "@/components/i18n-provider"
import { Lightbox } from "@/components/lightbox"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"

const CELL = [
  "col-span-2 h-[clamp(18rem,60vw,28rem)] lg:row-span-2",
  "h-[clamp(10rem,32vw,16rem)]",
  "h-[clamp(10rem,32vw,16rem)]",
  "col-span-2 h-[clamp(12rem,40vw,18rem)]",
] as const

/** Mosaico de cuatro fotos de las páginas de ubicación; cada una se amplía. */
export function LocationGallery({ photos }: { photos: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const { t } = useI18n()
  const close = useCallback(() => setOpen(null), [])
  const slides = photos.map((p) => ({ ...p, eyebrow: t.portfolio.filters[p.category], caption: p.place }))

  return (
    <>
      <div className="velo grid grid-cols-2 gap-3 sm:gap-5 lg:h-[clamp(30rem,42vw,40rem)] lg:grid-cols-4 lg:grid-rows-2">
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            data-alianzas={t.portfolio.enlarge}
            onClick={() => setOpen(i)}
            aria-label={`${t.portfolio.enlarge}: ${p.alt}`}
            className={`velo-foto foco-interior sobre-oscuro group relative cursor-zoom-in overflow-hidden rounded-2xl bg-muted lg:h-auto ${CELL[i % CELL.length]}`}
          >
            <PortfolioImage
              photo={p}
              fill
              quality={85}
              sizes={i === 0 || i === 3 ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 50vw, 25vw"}
              className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.02]"
            />
            <span className="hilo" aria-hidden="true" />
          </button>
        ))}
      </div>
      <Lightbox items={slides} index={open} onClose={close} onIndex={setOpen} />
    </>
  )
}
