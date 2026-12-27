"use client"

import { useState } from "react"
import Image, { type ImageProps } from "next/image"

import { photoCopy, type SizedPhoto } from "@/lib/photo-sizes"

export interface PortfolioImageProps extends Omit<ImageProps, "src" | "alt" | "loader" | "onError" | "unoptimized"> {
  photo: SizedPhoto & { alt: string }
}

/** De más rápida a más lenta. Si una falla, se prueba la siguiente en vez de dejar el hueco vacío. */
type Source = "copy" | "optimizer" | "original"

/** Foto de la web: usa las copias ya preparadas y, si faltan, el optimizador. */
export function PortfolioImage({ photo, ...props }: PortfolioImageProps) {
  const copy = photoCopy(photo)
  const [source, setSource] = useState<Source>(copy ? "copy" : "optimizer")

  return (
    <Image
      {...props}
      key={source}
      src={photo.image}
      alt={photo.alt}
      loader={source === "copy" && copy ? ({ width }) => copy(width) : undefined}
      unoptimized={source === "original"}
      onError={source === "original" ? undefined : () => setSource(source === "copy" ? "optimizer" : "original")}
    />
  )
}
