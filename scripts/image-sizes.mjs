// Copias AVIF y WebP de los fotogramas de cabecera. Ejecutar al cambiar uno: node scripts/image-sizes.mjs
import { mkdir } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const PHOTOS = ["public/images/hero-poster.jpg", "public/images/video/vestido.jpg"]
const OUT = "public/images/v"
// Los deviceSizes de next.config.ts.
const WIDTHS = [640, 828, 1080, 1280, 1600, 1920, 2560]

await mkdir(OUT, { recursive: true })
for (const photo of PHOTOS) {
  for (const width of WIDTHS) {
    const copy = sharp(photo).rotate().resize({ width, withoutEnlargement: true })
    const out = path.join(OUT, `${path.parse(photo).name}-${width}`)
    // Los ajustes con los que sirve Vercel la calidad 75 (la 72 pasa a 75): en AVIF, 75 × 50/80.
    await copy.clone().avif({ quality: 47, effort: 3 }).toFile(`${out}.avif`)
    await copy.clone().webp({ quality: 75 }).toFile(`${out}.webp`)
  }
}
