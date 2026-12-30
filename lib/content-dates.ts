import type { RouteKey } from "@/lib/i18n/config"

/**
 * Fecha del último cambio de CONTENIDO de cada página, para el lastmod del
 * sitemap y el dateModified del JSON-LD: actualizarla a mano al editar textos
 * o fotos. Con la fecha del build todas las URLs cambiaban en cada despliegue
 * y Google deja de usar un lastmod que no es fiable.
 */
export const LAST_CONTENT_UPDATE: Record<RouteKey, string> = {
  home: "2026-12-27",
  portfolio: "2026-12-23",
  services: "2026-12-27",
  tarragona: "2026-12-30",
  barcelona: "2026-12-30",
  girona: "2026-12-30",
  videoTarragona: "2026-12-30",
}
