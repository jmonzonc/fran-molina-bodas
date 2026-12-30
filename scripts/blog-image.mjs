// Prepara la foto de una entrada del blog: node scripts/blog-image.mjs foto.jpg nombre
// Deja en public/images/blog las copias AVIF y nombre-og.jpg, la imagen al compartir.
import path from "node:path"
import sharp from "sharp"

const [source, name] = process.argv.slice(2)
if (!source || !name) throw new Error("Uso: node scripts/blog-image.mjs <foto> <nombre>")

const OUT = "public/images/blog"
// Los mismos anchos que components/blog/blog-image.tsx.
for (const width of [640, 1080, 1600, 1920]) {
  await sharp(source)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .avif({ quality: 47, effort: 4 })
    .toFile(path.join(OUT, `${name}-${width}.avif`))
}
await sharp(source)
  .rotate()
  .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(path.join(OUT, `${name}-og.jpg`))
