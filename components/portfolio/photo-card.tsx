"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "framer-motion"

import { framingStyle } from "@/lib/framing"
import { EASE_SUAVE } from "@/lib/motion"
import { mosaicCell } from "@/lib/mosaic"
import type { GalleryItem } from "@/lib/portfolio-data"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"

const SURFACE = "[container-type:size] foco-interior sobre-oscuro absolute inset-0 block h-full w-full rounded-2xl text-left"

/** Pieza del mosaico: abre el visor (onOpen) o lleva a la página del evento (href). */
export function PhotoCard({
  photo,
  index,
  total,
  label,
  cursor,
  href,
  onOpen,
  children,
}: {
  photo: GalleryItem
  index: number
  total: number
  label: string
  /** Texto del cursor de alianzas */
  cursor: string
  href?: string
  onOpen?: () => void
  children?: ReactNode
}) {
  const reduce = useReducedMotion()
  const { span, sizes } = mosaicCell(index, total)

  const content = (
    <>
      <PortfolioImage
        photo={photo}
        fill
        quality={85}
        className="object-cover object-[50%_30%] transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.03]"
        style={framingStyle(photo.framing)}
        sizes={sizes}
        itemProp="contentUrl"
      />
      {children && (
        <span
          className="absolute inset-0 bg-gradient-to-t from-[#0f1a2b]/85 via-[#0f1a2b]/40 via-30% to-transparent to-60%"
          aria-hidden="true"
        />
      )}
      <span className="hilo" aria-hidden="true" />
      {children && <span className="absolute inset-x-0 bottom-0 p-6 sm:p-7">{children}</span>}
    </>
  )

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
      {href ? (
        <Link href={href} data-alianzas={cursor} className={SURFACE} aria-label={label}>
          {content}
        </Link>
      ) : (
        <button type="button" data-alianzas={cursor} onClick={onOpen} className={`${SURFACE} cursor-zoom-in`} aria-label={label}>
          {content}
        </button>
      )}
    </motion.article>
  )
}

/** Pie de la pieza: tipo de sesión, sitio, una frase en cursiva y un dato. */
export function PhotoCaption({ eyebrow, title, note, detail }: { eyebrow: string; title: string; note?: string; detail?: string }) {
  return (
    <>
      <span className="block text-[11px] font-medium uppercase tracking-eyebrow text-[#d4a574]">{eyebrow}</span>
      <span className="mt-1 block font-serif text-lg leading-snug text-white sm:text-xl" itemProp="name">
        {title}
      </span>
      {note && (
        <span className="mt-0.5 block font-serif text-[15px] italic text-white/85" itemProp="description">
          {note}
        </span>
      )}
      {detail && <span className="mt-1 block text-[13px] text-white/75">{detail}</span>}
    </>
  )
}
