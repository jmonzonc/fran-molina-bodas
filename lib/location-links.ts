import type { Locale } from "@/lib/i18n/config"
import type { LocationKey } from "@/lib/locations"

/**
 * Enlaces a las páginas de ubicación. Vive aparte de location-registry para
 * que el menú y el pie (client components) no arrastren sus textos al bundle.
 */
export const LOCATION_KEYS: LocationKey[] = ["tarragona", "barcelona", "girona", "videoTarragona"]

export const LOCATION_LABELS: Record<Locale, Record<LocationKey, string>> = {
  es: { tarragona: "Fotógrafo de bodas en Tarragona", barcelona: "Fotógrafo de bodas en Barcelona", girona: "Fotógrafo de bodas en Girona", videoTarragona: "Vídeo de bodas en Tarragona" },
  ca: { tarragona: "Fotògraf de casaments a Tarragona", barcelona: "Fotògraf de casaments a Barcelona", girona: "Fotògraf de casaments a Girona", videoTarragona: "Vídeo de casaments a Tarragona" },
  en: { tarragona: "Wedding photographer in Tarragona", barcelona: "Wedding photographer in Barcelona", girona: "Wedding photographer in Girona", videoTarragona: "Wedding videographer in Tarragona" },
}
