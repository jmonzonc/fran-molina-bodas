"use client"

import Image, { type ImageProps } from "next/image"

/** Los mismos anchos que genera scripts/blog-image.mjs. */
const WIDTHS = [640, 1080, 1600, 1920]

/** Foto del blog servida desde sus copias AVIF: no gasta el optimizador de Vercel. */
export function BlogImage({ name, alt, ...props }: Omit<ImageProps, "src" | "loader"> & { name: string }) {
  return (
    <Image
      {...props}
      src={name}
      alt={alt}
      loader={({ src, width }) => `/images/blog/${src}-${WIDTHS.find((size) => size >= width) ?? WIDTHS[WIDTHS.length - 1]}.avif`}
    />
  )
}
