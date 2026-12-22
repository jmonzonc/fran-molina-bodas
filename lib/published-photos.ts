import { unstable_cache } from "next/cache"

import type { Locale } from "@/lib/i18n/config"
import type { Category, GalleryItem } from "@/lib/portfolio-data"
import { PHOTOS_BUCKET, PHOTOS_TABLE, SUPABASE_URL, isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-admin"

export const PHOTOS_TAG = "portfolio-photos"

export interface PublishedPhoto {
  id: string
  path: string
  category: Category
  area: string
  venue: string | null
  caption: string | null
  created_at: string
}

export const publicPhotoUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${PHOTOS_BUCKET}/${path}`

export async function fetchPhotos(): Promise<PublishedPhoto[]> {
  const { data, error } = await supabaseAdmin()
    .from(PHOTOS_TABLE)
    .select("id, path, category, area, venue, caption, created_at")
    .order("created_at", { ascending: false })
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data
}

const cachedPhotos = unstable_cache(fetchPhotos, [PHOTOS_TAG], { tags: [PHOTOS_TAG], revalidate: 3600 })

/**
 * Fotos publicadas para las páginas estáticas. Un fallo de Supabase no rompe
 * el build (la galería sale con las fotos fijas); en runtime se propaga para
 * que ISR conserve la última versión buena de la página.
 */
export async function getPublishedPhotos(): Promise<PublishedPhoto[]> {
  if (!isSupabaseConfigured()) return []
  try {
    return await cachedPhotos()
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") return []
    throw error
  }
}

const SESSION_LABEL: Record<Locale, Record<Category, string>> = {
  es: { Preboda: "Sesión de preboda", Boda: "Fotografía de boda", Postboda: "Sesión de postboda" },
  ca: { Preboda: "Sessió de preboda", Boda: "Fotografia de casament", Postboda: "Sessió de postboda" },
  en: { Preboda: "Engagement session", Boda: "Wedding photography", Postboda: "Post-wedding session" },
}

/** Lo que Fran escribe sobre la foto está en castellano: en ca/en se usa solo tipo y lugar. */
export function toGalleryItem(photo: PublishedPhoto, lang: Locale): GalleryItem {
  const caption = lang === "es" ? photo.caption : null
  const location = [photo.venue, photo.area].filter(Boolean).join(", ")
  return {
    id: photo.id,
    category: photo.category,
    image: publicPhotoUrl(photo.path),
    place: [photo.area, photo.venue].filter(Boolean).join(" — "),
    description: caption ?? "",
    alt: `${caption ?? SESSION_LABEL[lang][photo.category]}, ${location}`,
  }
}
