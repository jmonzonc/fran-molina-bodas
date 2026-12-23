import { unstable_cache } from "next/cache"

import { SITE_URL } from "@/lib/config"
import { MAX_VISIBLE, eventSlug, type AdminEvent, type EventData } from "@/lib/events"
import { ROUTES, type Locale } from "@/lib/i18n/config"
import type { Category, EventCard, GalleryItem } from "@/lib/portfolio-data"
import { EVENTS_TABLE, PHOTOS_BUCKET, SUPABASE_URL, isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-admin"

export const PHOTOS_TAG = "portfolio-photos"

interface PhotoRow {
  id: string
  path: string
  caption: string | null
  visible: boolean
  created_at: string
}

interface EventRow extends EventData {
  id: string
  cover_id: string | null
  created_at: string
  photos: PhotoRow[]
}

/** Evento con las fotos que salen en la web; la portada va aparte. */
export interface PublishedEvent extends EventRow {
  slug: string
  cover: PhotoRow
}

export const publicPhotoUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${PHOTOS_BUCKET}/${path}`

async function fetchEvents(onlyVisible: boolean): Promise<EventRow[]> {
  let query = supabaseAdmin()
    .from(EVENTS_TABLE)
    .select(
      "id, category, area, venue, cover_id, created_at, photos:portfolio_photos!portfolio_photos_event_id_fkey(id, path, caption, visible, created_at)",
    )
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "photos", ascending: false })
  if (onlyVisible) query = query.eq("photos.visible", true).limit(MAX_VISIBLE, { referencedTable: "photos" })
  const { data, error } = await query.overrideTypes<EventRow[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data.filter((event) => event.photos.length > 0)
}

export async function fetchAdminEvents(): Promise<AdminEvent[]> {
  return (await fetchEvents(false)).map(({ id, category, area, venue, cover_id, photos }) => ({
    id,
    category,
    area,
    venue,
    cover_id,
    photos: photos.map((photo) => ({
      id: photo.id,
      url: publicPhotoUrl(photo.path),
      caption: photo.caption,
      visible: photo.visible,
    })),
  }))
}

const cachedEvents = unstable_cache(() => fetchEvents(true), [PHOTOS_TAG, "events"], {
  tags: [PHOTOS_TAG],
  revalidate: 3600,
})

/**
 * Eventos publicados para las páginas estáticas. Un fallo de Supabase no rompe
 * el build (la galería sale con las fotos fijas); en runtime se propaga para
 * que ISR conserve la última versión buena de la página.
 */
export async function getPublishedEvents(): Promise<PublishedEvent[]> {
  if (!isSupabaseConfigured()) return []
  try {
    return (await cachedEvents()).map((event) => ({
      ...event,
      slug: eventSlug(event),
      cover: event.photos.find((photo) => photo.id === event.cover_id) ?? event.photos[0],
    }))
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") return []
    throw error
  }
}

/** Busca por el final del enlace, que no cambia aunque cambie el nombre. */
export async function getPublishedEvent(slug: string): Promise<PublishedEvent | undefined> {
  const key = slug.slice(-8)
  return (await getPublishedEvents()).find((event) => event.id.startsWith(key))
}

export const eventPath = (event: PublishedEvent, lang: Locale) => `${ROUTES[lang].portfolio}/${event.slug}`

/** hreflang del evento para metadata y sitemap. */
export const eventAlternates = (event: PublishedEvent) => ({
  es: `${SITE_URL}${eventPath(event, "es")}`,
  ca: `${SITE_URL}${eventPath(event, "ca")}`,
  en: `${SITE_URL}${eventPath(event, "en")}`,
  "x-default": `${SITE_URL}${eventPath(event, "es")}`,
})

/** Por debajo, o sin el nombre del sitio, la página del evento es pobre para Google. */
const MIN_INDEXABLE = 6
export const isIndexable = (event: PublishedEvent) =>
  event.photos.length >= MIN_INDEXABLE && Boolean(event.venue)

const SESSION_LABEL: Record<Locale, Record<Category, string>> = {
  es: { Preboda: "Sesión de preboda", Boda: "Fotografía de boda", Postboda: "Sesión de postboda" },
  ca: { Preboda: "Sessió de preboda", Boda: "Fotografia de casament", Postboda: "Sessió de postboda" },
  en: { Preboda: "Engagement session", Boda: "Wedding photography", Postboda: "Post-wedding session" },
}

/** Lo que Fran escribe sobre la foto está en castellano: en ca/en se usa solo tipo y lugar. */
function toGalleryItem(event: PublishedEvent, photo: PhotoRow, lang: Locale): GalleryItem {
  const caption = lang === "es" ? photo.caption : null
  const location = [event.venue, event.area].filter(Boolean).join(", ")
  return {
    id: photo.id,
    category: event.category,
    image: publicPhotoUrl(photo.path),
    place: [event.area, event.venue].filter(Boolean).join(" — "),
    description: caption ?? "",
    alt: `${caption ?? SESSION_LABEL[lang][event.category]}, ${location}`,
  }
}

export const eventGallery = (event: PublishedEvent, lang: Locale): GalleryItem[] =>
  event.photos.map((photo) => toGalleryItem(event, photo, lang))

export const eventCover = (event: PublishedEvent, lang: Locale): GalleryItem => toGalleryItem(event, event.cover, lang)

export function toEventCard(event: PublishedEvent, lang: Locale): EventCard {
  return {
    id: event.id,
    category: event.category,
    title: event.venue ?? event.area,
    area: event.venue ? event.area : "",
    count: event.photos.length,
    cover: eventCover(event, lang),
    href: eventPath(event, lang),
  }
}
