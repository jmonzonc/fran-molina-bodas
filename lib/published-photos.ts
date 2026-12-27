import { unstable_cache } from "next/cache"

import { SITE_URL } from "@/lib/config"
import { MAX_VISIBLE, eventSlug, type AdminEvent, type EventData } from "@/lib/events"
import { ROUTES, type Locale } from "@/lib/i18n/config"
import type { Framing } from "@/lib/framing"
import type { Category, EventCard, GalleryItem } from "@/lib/portfolio-data"
import { EVENTS_TABLE, PHOTOS_BUCKET, SUPABASE_URL, isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-admin"

export const PHOTOS_TAG = "portfolio-photos"

interface PhotoRow {
  id: string
  path: string
  caption: string | null
  visible: boolean
  created_at: string
  /** Solo en las fotos iniciales, que viven fuera del bucket del panel. */
  source_url: string | null
  framing: Framing | null
  resized: boolean
  translations: { alt?: Partial<Record<Locale, string>>; caption?: Partial<Record<Locale, string>> } | null
}

interface EventRow extends EventData {
  id: string
  cover_id: string | null
  created_at: string
  description: string | null
  translations: { description?: Partial<Record<Locale, string>> } | null
  photos: PhotoRow[]
}

/** Evento con las fotos que salen en la web; la portada va aparte. */
export interface PublishedEvent extends EventRow {
  slug: string
  cover: PhotoRow
}

const photoUrl = ({ path, source_url }: PhotoRow) =>
  source_url ?? `${SUPABASE_URL}/storage/v1/object/public/${PHOTOS_BUCKET}/${path}`

async function fetchEvents(onlyVisible: boolean): Promise<EventRow[]> {
  let query = supabaseAdmin()
    .from(EVENTS_TABLE)
    .select(
      "id, category, area, venue, description, cover_id, created_at, translations, photos:portfolio_photos!portfolio_photos_event_id_fkey(id, path, source_url, caption, translations, visible, framing, resized, created_at)",
    )
    .order("position", { ascending: true, nullsFirst: true })
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "photos", ascending: false })
    .order("id", { referencedTable: "photos" })
  if (onlyVisible) query = query.eq("photos.visible", true).limit(MAX_VISIBLE, { referencedTable: "photos" })
  const { data, error } = await query.overrideTypes<EventRow[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data.filter((event) => event.photos.length > 0)
}

export async function fetchAdminEvents(): Promise<AdminEvent[]> {
  return (await fetchEvents(false)).map(({ id, category, area, venue, description, cover_id, translations, photos }) => ({
    id,
    category,
    area,
    venue,
    cover_id,
    description,
    translations: { ca: "", en: "", ...translations?.description },
    photos: photos.map((photo) => ({
      id: photo.id,
      url: photoUrl(photo),
      caption: photo.caption,
      translations: { ca: "", en: "", ...photo.translations?.caption },
      visible: photo.visible,
      shared: photo.source_url !== null,
      framing: photo.framing,
      resized: photo.resized,
    })),
  }))
}

const cachedEvents = unstable_cache(() => fetchEvents(true), [PHOTOS_TAG, "events-v5"], {
  tags: [PHOTOS_TAG],
  revalidate: 3600,
})

/** Si como finca se ha escrito la provincia, no se repite: cuenta como evento sin finca. */
const withoutRepeatedPlace = (event: EventRow): EventRow =>
  event.venue?.trim().toLowerCase() === event.area.trim().toLowerCase() ? { ...event, venue: null } : event

/**
 * Eventos publicados para las páginas estáticas. Un fallo de Supabase no rompe
 * el build (la galería sale con las fotos fijas); en runtime se propaga para
 * que ISR conserve la última versión buena de la página.
 */
export async function getPublishedEvents(): Promise<PublishedEvent[]> {
  if (!isSupabaseConfigured()) return []
  try {
    return (await cachedEvents()).map((row) => withoutRepeatedPlace(row)).map((event) => ({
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

/** Frase del evento en el idioma de la página; vacía si no hay o falta traducirla. */
export const eventDescription = (event: PublishedEvent, lang: Locale) =>
  (lang === "es" ? event.description : event.translations?.description?.[lang]) ?? ""

/** En ca/en, si falta la traducción del texto, se usa solo tipo y lugar. */
function toGalleryItem(event: PublishedEvent, photo: PhotoRow, lang: Locale): GalleryItem {
  const caption = lang === "es" ? photo.caption : photo.translations?.caption?.[lang]
  const { venue } = event
  const location = [venue, event.area].filter(Boolean).join(", ")
  return {
    id: photo.id,
    category: event.category,
    image: photoUrl(photo),
    place: [event.area, venue].filter(Boolean).join(" — "),
    description: caption ?? "",
    alt: photo.translations?.alt?.[lang] ?? `${caption ?? SESSION_LABEL[lang][event.category]}, ${location}`,
    framing: photo.framing,
    resized: photo.resized,
  }
}

export const eventGallery = (event: PublishedEvent, lang: Locale): GalleryItem[] =>
  event.photos.map((photo) => toGalleryItem(event, photo, lang))

export const eventCover = (event: PublishedEvent, lang: Locale): GalleryItem => {
  const cover = toGalleryItem(event, event.cover, lang)
  return { ...cover, description: eventDescription(event, lang) || cover.description }
}

/** Con menos fotos, la tarjeta abre el visor en vez de llevar a una página casi vacía. */
const MIN_PAGE = 3

export function toEventCard(event: PublishedEvent, lang: Locale): EventCard {
  return {
    id: event.id,
    category: event.category,
    title: event.venue ?? event.area,
    area: event.venue ? event.area : "",
    count: event.photos.length,
    cover: eventCover(event, lang),
    ...(event.photos.length < MIN_PAGE ? { photos: eventGallery(event, lang) } : { href: eventPath(event, lang) }),
  }
}
