import type { Framing } from "@/lib/framing"
import type { Category } from "@/lib/portfolio-data"

/** Fotos de un mismo evento que se enseñan en la web. El resto queda guardado en /admin. */
export const MAX_VISIBLE = 20

export interface EventData {
  category: Category
  area: string
  venue: string | null
}

/** Catalán e inglés de un texto escrito en castellano; vacío si falta. */
export interface Translations {
  ca: string
  en: string
}

export interface AdminPhoto {
  id: string
  url: string
  caption: string | null
  translations: Translations
  visible: boolean
  /** La usan también otras páginas: al borrarla del portfolio se conserva el archivo. */
  shared: boolean
  /** Sin valor hasta que el panel busca las caras. */
  framing: Framing | null
  /** Versión de sus copias en varios anchos (lib/photo-sizes.ts); 0 si no tiene. */
  copies: number
}

export interface AdminEvent extends EventData {
  id: string
  cover_id: string | null
  description: string | null
  /** De la frase del evento. */
  translations: Translations
  /** De la primera a la última, en el orden en que salen en la web. */
  photos: AdminPhoto[]
}

export const eventName = ({ category, area, venue }: EventData) => `${category} · ${venue ?? area}`

/** Reparte `slots` elecciones entre `total` fotos para cubrir el evento de principio a fin. */
export function spread(total: number, slots: number): Set<number> {
  const count = Math.min(total, Math.max(0, slots))
  return new Set(Array.from({ length: count }, (_, i) => Math.ceil((i * total) / count)))
}

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** El final identifica el evento: si Fran corrige el nombre, el enlace antiguo redirige al nuevo. */
export const eventSlug = (event: EventData & { id: string }) =>
  `${slugify([event.category, event.venue, event.area].filter(Boolean).join(" "))}-${event.id.slice(0, 8)}`
