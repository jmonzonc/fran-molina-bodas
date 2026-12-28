"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

import { getWhatsAppLink } from "@/lib/config"
import { EASE_SUAVE } from "@/lib/motion"
import { useI18n } from "@/components/i18n-provider"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"
import { WhatsAppIcon } from "@/components/whatsapp-icon"

export interface Slide {
  id: number | string
  image: string
  resized?: boolean
  alt: string
  caption: string
  eyebrow?: string
}

/** Foto ampliada sobre una página de álbum. Con una sola foto no hay contador ni flechas. */
export function Lightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: Slide[]
  index: number | null
  onClose: () => void
  onIndex: (index: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const startX = useRef<number | null>(null)
  const [direction, setDirection] = useState(0)
  const { t, c } = useI18n()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  const total = items.length
  const several = total > 1
  const go = useCallback(
    (delta: number) => {
      if (index === null || total < 2) return
      setDirection(delta)
      onIndex((index + delta + total) % total)
    },
    [index, total, onIndex],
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

  // Mientras el velo cae sigue a la vista la última foto.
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
      className="lightbox-v2 m-0 touch-pan-y touch-pinch-zoom h-[100dvh] max-h-none w-screen max-w-none bg-lino p-0 text-primary"
      aria-label={t.portfolio.galleryAria}
    >
      {item && (
        <div className="grid h-full grid-rows-[auto_1fr_auto]">
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <p className="font-serif text-base italic text-muted-foreground">
              {several && `${(position ?? 0) + 1} / ${total}`}
            </p>
            {/* Cerrar va primero en el DOM: showModal() enfoca el primer control */}
            <div className="flex flex-row-reverse items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                autoFocus
                className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/50 text-primary transition-colors duration-300 hover:border-accent hover:bg-accent/15"
                aria-label={t.portfolio.close}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <a
                href={getWhatsAppLink(c.whatsapp.general)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.floating.aria}
                data-lead="whatsapp_visor"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-[#1a365d] transition-colors duration-300 hover:bg-[#dcb287]"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div className="relative min-h-0 overflow-hidden">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={item.id}
                custom={direction}
                className="absolute inset-0 px-4 pb-6 pt-2 sm:px-20"
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.45, ease: EASE_SUAVE }}
              >
                <div className="relative h-full w-full" data-alianzas="">
                  <PortfolioImage
                    photo={item}
                    fill
                    quality={90}
                    sizes="100vw"
                    className="object-contain drop-shadow-[0_8px_14px_rgb(26_54_93/0.2)]"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {several && (
              <button
                type="button"
                onClick={() => go(-1)}
                className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-accent/50 text-primary transition-colors duration-300 hover:border-accent hover:bg-accent/15 sm:flex"
                aria-label={t.portfolio.prev}
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
            {several && (
              <button
                type="button"
                onClick={() => go(1)}
                className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-accent/50 text-primary transition-colors duration-300 hover:border-accent hover:bg-accent/15 sm:flex"
                aria-label={t.portfolio.next}
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-5 text-center sm:justify-center sm:px-8">
            {several && (
              <button
                type="button"
                onClick={() => go(-1)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/50 text-primary active:bg-accent/20 sm:hidden"
                aria-label={t.portfolio.prev}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            <div aria-live="polite" className="mx-auto sm:mx-0">
              {item.eyebrow && (
                <p className="mb-1 text-[11px] font-medium uppercase tracking-eyebrow text-accent-ink">{item.eyebrow}</p>
              )}
              <p className="font-serif text-lg leading-snug text-balance">{item.caption}</p>
            </div>
            {several && (
              <button
                type="button"
                onClick={() => go(1)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/50 text-primary active:bg-accent/20 sm:hidden"
                aria-label={t.portfolio.next}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
