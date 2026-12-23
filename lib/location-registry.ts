import type { Locale } from "@/lib/i18n/config"
import { LOCATIONS_ES, type LocationData, type LocationKey } from "@/lib/locations"
import { LOCATIONS_CA } from "@/lib/locations-ca"
import { LOCATIONS_EN } from "@/lib/locations-en"

export const LOCATIONS: Record<Locale, Record<LocationKey, LocationData>> = {
  es: LOCATIONS_ES,
  ca: LOCATIONS_CA,
  en: LOCATIONS_EN,
}
