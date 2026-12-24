/** Datos y reglas de las entregas privadas que comparten el panel, la web y el servidor. */

const MB = 1024 ** 2
export const GB = 1024 ** 3

/**
 * Todo lo guardado a la vez, sumando todas las entregas: por debajo de los 10 GB
 * gratuitos de R2. Lo hace cumplir la base de datos (check_delivery_storage).
 */
export const MAX_TOTAL_BYTES = 9 * GB
/** Todas las partes miden lo mismo menos la última, como exige R2. */
export const PART_BYTES = 32 * MB
/** Fotos que se registran o se cierran en una sola llamada al servidor. */
export const MAX_BATCH = 40
/** Un ZIP mayor da problemas en móviles y obliga a empezar de cero si se corta. */
export const MAX_ZIP_BYTES = 2 * GB

export const DAYS_OPTIONS = [7, 15, 30]
export const PAGE_SIZE = 60

export type FileKind = "photo" | "video" | "zip"

export interface Delivery {
  id: string
  slug: string
  title: string
  event_date: string | null
  code: string
  days: number
  consent_at: string | null
  published_at: string | null
  expires_at: string | null
  purged_at: string | null
  cover_id: string | null
}

export interface DeliverySummary extends Delivery {
  photos: number
  videos: number
  /** Fotos listas que aún no están en un ZIP. */
  unzipped: number
  unfinished: number
  bytes: number
}

export interface DeliveryFile {
  id: string
  delivery_id: string
  kind: FileKind
  name: string
  size: number
  width: number | null
  height: number | null
  web_size: number | null
  upload_id: string | null
  ready: boolean
  zip_id: string | null
}

export type AdminFile = Omit<DeliveryFile, "delivery_id" | "upload_id"> & { thumb: string | null }

/** Lo que recibe el navegador para subir un archivo directamente a R2. */
export interface UploadTicket {
  id: string
  ready: boolean
  parts: { number: number; url: string }[]
  previews: { web: string; thumb: string } | null
}

/** Una foto que cabe en una sola petición a R2. Sin `urls`, ya estaba subida. */
export interface PhotoTicket {
  id: string
  urls: { original: string; web: string; thumb: string } | null
}

export interface GalleryPhoto {
  id: string
  name: string
  width: number
  height: number
  thumb: string
  web: string
}

export type DeliveryState = "draft" | "scheduled" | "open" | "closed"

export function deliveryState(delivery: Delivery, now = Date.now()): DeliveryState {
  if (delivery.purged_at) return "closed"
  if (!delivery.published_at || !delivery.expires_at) return "draft"
  if (Date.parse(delivery.expires_at) <= now) return "closed"
  return Date.parse(delivery.published_at) > now ? "scheduled" : "open"
}

export function formatBytes(bytes: number): string {
  const [value, unit] = bytes >= GB ? [bytes / GB, "GB"] : [Math.max(bytes / MB, 0.1), "MB"]
  const digits = value < 10 ? 1 : 0
  return `${value.toLocaleString("es-ES", { maximumFractionDigits: digits })} ${unit}`
}

/** Siempre en hora de España, también cuando lo escribe el servidor. */
export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" })

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" })

/** La fecha de la boda no lleva hora: se lee en UTC para que no salte de día. */
export const formatEventDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export const plural = (n: number, one: string, many: string) => `${n.toLocaleString("es-ES")} ${n === 1 ? one : many}`

export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`
export const cleanCode = (input: string) => input.toUpperCase().replace(/[^A-Z0-9]/g, "")
