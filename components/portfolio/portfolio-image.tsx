"use client"

import { useState } from "react"
import Image, { type ImageProps } from "next/image"

import { sizeUrl } from "@/lib/photo-sizes"

export interface PortfolioImageProps extends Omit<ImageProps, "src" | "alt" | "loader" | "onError" | "unoptimized"> {
  photo: { id: number | string; image: string; alt: string; resized?: boolean }
}

/** De más rápida a más lenta. Si una falla, se prueba la siguiente en vez de dejar el hueco vacío. */
type Source = "copy" | "optimizer" | "original"

/** Foto del portfolio: usa las copias ya preparadas y, si faltan, el optimizador. */
export function PortfolioImage({ photo, ...props }: PortfolioImageProps) {
  const [source, setSource] = useState<Source>(photo.resized ? "copy" : "optimizer")
  const id = String(photo.id)

  return (
    <Image
      {...props}
      key={source}
      src={photo.image}
      alt={photo.alt}
      loader={source === "copy" ? ({ width }) => sizeUrl(id, width) : undefined}
      unoptimized={source === "original"}
      onError={source === "original" ? undefined : () => setSource(source === "copy" ? "optimizer" : "original")}
    />
  )
}
