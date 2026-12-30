"use client"

import { useState } from "react"
import Image, { type ImageProps } from "next/image"

import { COPIES_VERSION, copyId, sizeUrl, type SizedPhoto } from "@/lib/photo-sizes"

export interface PortfolioImageProps extends Omit<ImageProps, "src" | "alt" | "loader" | "onError" | "unoptimized"> {
  photo: SizedPhoto & { alt: string }
}

/** Si una falla, se prueba la siguiente en vez de dejar el hueco vacío. El optimizador gasta la cuota mensual de Vercel. */
type Source = "copy" | "optimizer" | "original"

/** Foto de Supabase: usa las copias ya preparadas y, si faltan, el optimizador. */
export function PortfolioImage({ photo, ...props }: PortfolioImageProps) {
  const id = copyId(photo)
  const [source, setSource] = useState<Source>(id ? "copy" : "optimizer")

  return (
    <Image
      {...props}
      key={source}
      src={photo.image}
      alt={photo.alt}
      loader={source === "copy" && id ? ({ width }) => sizeUrl(id, width, photo.copies || COPIES_VERSION) : undefined}
      unoptimized={source === "original"}
      onError={source === "original" ? undefined : () => setSource(source === "copy" ? "optimizer" : "original")}
    />
  )
}
