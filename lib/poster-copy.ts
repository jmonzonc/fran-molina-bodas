import type { ImageLoader } from "next/image"

const COPIES: Record<string, string> = {
  "/images/hero-poster.jpg": "/images/v/hero-poster",
  "/images/video/vestido.jpg": "/images/v/vestido",
}

/** Copias ya preparadas del póster (scripts/image-sizes.mjs), para no gastar el optimizador de Vercel. */
export function posterLoader(src: string): ImageLoader | undefined {
  const copy = COPIES[src]
  return copy ? ({ width }) => `${copy}-${width}.webp` : undefined
}
