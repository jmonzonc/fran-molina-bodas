import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/config"
import { getPublishedPhotos } from "@/lib/published-photos"
import { LOCALES, languageAlternates, type RouteKey } from "@/lib/i18n/config"

/**
 * lastModified es la fecha del último cambio de CONTENIDO de cada página:
 * actualizarla a mano al editar textos o fotos. Con la fecha del build
 * todas las URLs cambiaban en cada despliegue y Google deja de usar un
 * lastmod que no es fiable. La home avanza sola cuando Fran publica una
 * foto. priority y changefreq se omiten: los ignora. Las páginas legales
 * llevan noindex y no se listan.
 */
const LAST_CONTENT_UPDATE: Record<RouteKey, string> = {
  home: "2026-12-23",
  services: "2026-12-23",
  tarragona: "2026-12-23",
  barcelona: "2026-12-23",
  girona: "2026-12-23",
  videoTarragona: "2026-12-23",
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [latest] = await getPublishedPhotos()
  const latestPhoto = latest?.created_at.slice(0, 10) ?? ""
  const updated = {
    ...LAST_CONTENT_UPDATE,
    home: latestPhoto > LAST_CONTENT_UPDATE.home ? latestPhoto : LAST_CONTENT_UPDATE.home,
  }

  return (Object.keys(LAST_CONTENT_UPDATE) as RouteKey[]).flatMap((key) => {
    const languages = languageAlternates(key, SITE_URL)
    return LOCALES.map((lang) => ({
      url: languages[lang],
      lastModified: updated[key],
      alternates: { languages },
    }))
  })
}
