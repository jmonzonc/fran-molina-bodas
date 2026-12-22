import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/config"
import { getPublishedPhotos } from "@/lib/published-photos"
import { LOCALES, languageAlternates, type RouteKey } from "@/lib/i18n/config"

/**
 * lastModified es la fecha del último cambio de CONTENIDO de cada página:
 * actualizarla a mano al editar textos o fotos. Con la fecha del build
 * todas las URLs cambiaban en cada despliegue y Google deja de usar un
 * lastmod que no es fiable. La home avanza sola cuando Fran publica una
 * foto. priority y changefreq se omiten: los ignora.
 */
const LAST_CONTENT_UPDATE: Record<RouteKey, string> = {
  home: "2026-11-30",
  services: "2026-11-30",
  tarragona: "2026-12-22",
  barcelona: "2026-12-22",
  girona: "2026-11-30",
  videoTarragona: "2026-11-30",
}

const LEGAL_PAGES = ["privacidad", "cookies", "aviso-legal"]
const LEGAL_UPDATE = "2026-11-30"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [latest] = await getPublishedPhotos()
  const latestPhoto = latest?.created_at.slice(0, 10) ?? ""
  const updated = {
    ...LAST_CONTENT_UPDATE,
    home: latestPhoto > LAST_CONTENT_UPDATE.home ? latestPhoto : LAST_CONTENT_UPDATE.home,
  }

  const pages = (Object.keys(LAST_CONTENT_UPDATE) as RouteKey[]).flatMap((key) => {
    const languages = languageAlternates(key, SITE_URL)
    return LOCALES.map((lang) => ({
      url: languages[lang],
      lastModified: updated[key],
      alternates: { languages },
    }))
  })

  return [...pages, ...LEGAL_PAGES.map((path) => ({ url: `${SITE_URL}/${path}`, lastModified: LEGAL_UPDATE }))]
}
