"use client"

import { useCallback, useMemo, useState } from "react"

import { MOSAIC_GRID } from "@/lib/mosaic"
import type { GalleryItem } from "@/lib/portfolio-data"
import { useI18n } from "@/components/i18n-provider"
import { Lightbox } from "@/components/lightbox"
import { PhotoCard } from "@/components/portfolio/photo-card"

/** Todas las fotos visibles de un evento, sin texto encima. */
export function EventGallery({ photos }: { photos: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const { t } = useI18n()
  const close = useCallback(() => setOpen(null), [])
  const slides = useMemo(
    () => photos.map((photo) => ({ ...photo, eyebrow: t.portfolio.filters[photo.category], caption: photo.description || photo.place })),
    [photos, t],
  )

  return (
    <>
      <div className={MOSAIC_GRID}>
        {photos.map((photo, index) => (
          <PhotoCard
            key={photo.id}
            photo={photo}
            index={index}
            total={photos.length}
            label={`${t.portfolio.enlarge} ${index + 1}: ${photo.alt}`}
            cursor={t.portfolio.enlarge}
            onOpen={() => setOpen(index)}
          />
        ))}
      </div>
      <Lightbox items={slides} index={open} onClose={close} onIndex={setOpen} />
    </>
  )
}
