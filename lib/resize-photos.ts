import sharp from "sharp"

import { oldSizePaths, sizePaths, type StoredPhoto } from "@/lib/delete-photos"
import { COPIES_VERSION, PHOTO_WIDTHS, SIZES_FOLDER, sizeFile } from "@/lib/photo-sizes"
import { PHOTOS_BUCKET, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

// Medido con lo que servía el optimizador de Vercel en producción: mismo peso y misma fidelidad.
const AVIF = { quality: 55, effort: 2, chromaSubsampling: "4:2:0" }
const DOWNLOAD_TIMEOUT = 20_000

async function download({ path, source_url }: StoredPhoto): Promise<Buffer> {
  if (!source_url) {
    const { data, error } = await supabaseAdmin().storage.from(PHOTOS_BUCKET).download(path)
    if (error) throw error
    return Buffer.from(await data.arrayBuffer())
  }
  const response = await fetch(source_url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT) })
  if (!response.ok) throw new Error(`Descarga ${response.status}`)
  return Buffer.from(await response.arrayBuffer())
}

/** Guarda las copias de la foto y la marca como lista. Se puede repetir. */
export async function resizePhoto(photo: StoredPhoto): Promise<void> {
  const supabase = supabaseAdmin()
  const bucket = supabase.storage.from(PHOTOS_BUCKET)
  const largest = PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1]
  // Una sola lectura del original, que puede medir 6000 px.
  const { data, info } = await sharp(await download(photo))
    .rotate()
    .resize({ width: largest, withoutEnlargement: true })
    .toColourspace("srgb")
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const raw = { width: info.width, height: info.height, channels: info.channels }

  await Promise.all(
    PHOTO_WIDTHS.map(async (width) => {
      const copy = await sharp(data, { raw }).resize({ width, withoutEnlargement: true }).avif(AVIF).toBuffer()
      const { error } = await bucket.upload(`${SIZES_FOLDER}/${sizeFile(photo.id, width)}`, copy, {
        contentType: "image/avif",
        cacheControl: "31536000",
        upsert: true,
      })
      if (error) throw error
    }),
  )

  const { data: updated, error } = await supabase.from(PHOTOS_TABLE).update({ copies: COPIES_VERSION, resized: true }).eq("id", photo.id).select("id")
  if (error) throw error
  // Sin fila, la han borrado mientras tanto.
  await bucket.remove(updated.length ? oldSizePaths(photo.id) : sizePaths(photo.id))
}
