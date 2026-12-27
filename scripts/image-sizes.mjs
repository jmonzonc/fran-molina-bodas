// Copias WebP de las fotos fijas de public/images. Ejecutar al añadir o cambiar una: node scripts/image-sizes.mjs
import { mkdir, readdir } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

const ROOT = "public/images"
const OUT = `${ROOT}/v`
// Mismos anchos que PHOTO_WIDTHS en lib/photo-sizes.ts.
const WIDTHS = [640, 1080, 1600, 1920, 2560]

await mkdir(OUT, { recursive: true })
const files = (await readdir(ROOT, { recursive: true })).filter(
  (file) => /\.jpe?g$/i.test(file) && !file.startsWith("v/") && !path.basename(file).startsWith("og-"),
)
for (const file of files) {
  for (const width of WIDTHS) {
    await sharp(path.join(ROOT, file))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 78, effort: 6 })
      .toFile(path.join(OUT, `${path.parse(file).name}-${width}.webp`))
  }
}
