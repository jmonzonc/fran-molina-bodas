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
    // Lo mismo que hace next/image: con las qualities de next.config.ts, 72 pasa a 75; en AVIF resta 20.
    await copy.clone().avif({ quality: 55, effort: 3 }).toFile(`${out}.avif`)
    await copy.clone().webp({ quality: 75 }).toFile(`${out}.webp`)
  }
}
