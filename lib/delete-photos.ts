import { PHOTO_WIDTHS, SIZES_FOLDER, sizeFile } from "@/lib/photo-sizes"
import { PHOTOS_BUCKET, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

export interface StoredPhoto {
  id: string
  path: string
  source_url: string | null
}

export const STORED_PHOTO = "id, path, source_url"

/** Las primeras copias eran WebP. */
export const oldSizePaths = (id: string) => PHOTO_WIDTHS.map((width) => `${SIZES_FOLDER}/${id}-${width}.webp`)

export const sizePaths = (id: string) => [
  ...PHOTO_WIDTHS.map((width) => `${SIZES_FOLDER}/${sizeFile(id, width)}`),
  ...oldSizePaths(id),
]

/**
 * Borra archivos y filas. Primero los archivos: si algo falla a medias, las
 * filas siguen ahí y se puede reintentar. Las fotos iniciales (source_url) las
 * usan otras páginas: su archivo no se toca, solo las copias del portfolio.
 */
export async function deletePhotos(photos: StoredPhoto[]): Promise<void> {
  if (!photos.length) return
  const supabase = supabaseAdmin()
  const paths = photos.flatMap(({ id, path, source_url }) => [...sizePaths(id), ...(source_url ? [] : [path])])
  const { error: fileError } = await supabase.storage.from(PHOTOS_BUCKET).remove(paths)
  if (fileError) throw fileError
  const { error } = await supabase.from(PHOTOS_TABLE).delete().in("id", photos.map(({ id }) => id))
  if (error) throw error
}
