"use client"

import { useCallback, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

import { EASE_SUAVE } from "@/lib/motion"
import { useI18n } from "@/components/i18n-provider"
import { Lightbox } from "@/components/lightbox"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"

/**
 * Foto de capítulo: se descubre de abajo arriba (clip-path) mientras la
 * imagen se aclara como tras un velo. Una sola vez, al entrar. Al pulsarla se amplía.
 */
export function RevealImage({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string
  alt: string
  className?: string
  priority?: boolean
}) {
  const reduce = useReducedMotion()
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])

  return (
    <>
      <motion.button
        type="button"
        data-alianzas={t.portfolio.enlarge}
        aria-label={`${t.portfolio.enlarge}: ${alt}`}
        onClick={() => setOpen(0)}
        className={`foco-interior sobre-oscuro group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl shadow-2xl ${className}`}
        initial={reduce ? false : { clipPath: "inset(18% 0% 0% 0% round 1rem)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1rem)" }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.15, 1] }}
      >
        <motion.span
          className="absolute inset-0 block"
          initial={reduce ? false : { scale: 1.06, filter: "blur(8px)" }}
          whileInView={{ scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.6, ease: EASE_SUAVE }}
        >
          <PortfolioImage
            photo={{ id: src, image: src, alt }}
            fill
            quality={85}
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.02]"
          />
        </motion.span>
        <span className="hilo" aria-hidden="true" />
      </motion.button>
      <Lightbox items={[{ id: src, image: src, alt, caption: alt }]} index={open} onClose={close} onIndex={setOpen} />
    </>
  )
}
