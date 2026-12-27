"use client"

import { useState } from "react"
import Image, { type ImageProps } from "next/image"

import { sizeUrl } from "@/lib/photo-sizes"

export interface PortfolioImageProps extends Omit<ImageProps, "src" | "alt" | "loader" | "onError" | "unoptimized"> {
  photo: { id: number | string; image: string; alt: string; resized?: boolean }
}

/** Si una falla, se prueba la siguiente en vez de dejar el hueco vacío. */
type Source = "optimizer" | "copy" | "original"

/**
 * Foto del portfolio. Va primero el optimizador porque sus AVIF pesan la mitad y se quedan
 * en la caché de Vercel. Las copias WebP cubren sus fallos (p. ej. cuota mensual agotada).
 */
export function PortfolioImage({ photo, ...props }: PortfolioImageProps) {
  const [source, setSource] = useState<Source>("optimizer")
  const id = String(photo.id)

  return (
    <Image
      {...props}
      key={source}
      src={photo.image}
      alt={photo.alt}
      loader={source === "copy" ? ({ width }) => sizeUrl(id, width) : undefined}
      unoptimized={source === "original"}
      onError={source === "original" ? undefined : () => setSource(source === "optimizer" && photo.resized ? "copy" : "original")}
    />
  )
}
