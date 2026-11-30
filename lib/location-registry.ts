import type { Locale } from "@/lib/i18n/config"
import { LOCATIONS_ES, type LocationData, type LocationKey } from "@/lib/locations"
import { LOCATIONS_CA } from "@/lib/locations-ca"
import { LOCATIONS_EN } from "@/lib/locations-en"

export const LOCATIONS: Record<Locale, Record<LocationKey, LocationData>> = {
  es: LOCATIONS_ES,
  ca: LOCATIONS_CA,
  en: LOCATIONS_EN,
}

export const LOCATION_KEYS: LocationKey[] = ["tarragona", "barcelona", "girona", "videoTarragona"]

/** Etiquetas de enlaces cruzados entre ubicaciones. */
export const LOCATION_LABELS: Record<Locale, Record<LocationKey, string>> = {
  es: { tarragona: "Fotógrafo en Tarragona", barcelona: "Fotógrafo en Barcelona", girona: "Fotógrafo en Girona", videoTarragona: "Vídeo de bodas en Tarragona" },
  ca: { tarragona: "Fotògraf a Tarragona", barcelona: "Fotògraf a Barcelona", girona: "Fotògraf a Girona", videoTarragona: "Vídeo de casaments a Tarragona" },
  en: { tarragona: "Photographer in Tarragona", barcelona: "Photographer in Barcelona", girona: "Photographer in Girona", videoTarragona: "Wedding film in Tarragona" },
}
