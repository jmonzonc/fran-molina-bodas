import { PHOTOS_BUCKET, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

export interface StoredPhoto {
  id: string
  path: string
  source_url: string | null
}

export const STORED_PHOTO = "id, path, source_url"

/**
 * Borra archivos y filas. Primero los archivos: si algo falla a medias, las
 * filas siguen ahí y se puede reintentar. Las fotos iniciales (source_url) las
 * usan otras páginas: su archivo no se toca.
 */
export async function deletePhotos(photos: StoredPhoto[]): Promise<void> {
  if (!photos.length) return
  const supabase = supabaseAdmin()
  const paths = photos.filter(({ source_url }) => !source_url).map(({ path }) => path)
  if (paths.length) {
    const { error } = await supabase.storage.from(PHOTOS_BUCKET).remove(paths)
    if (error) throw error
  }
  const { error } = await supabase.from(PHOTOS_TABLE).delete().in("id", photos.map(({ id }) => id))
  if (error) throw error
}
