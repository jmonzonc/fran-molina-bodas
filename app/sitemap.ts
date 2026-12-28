import type { MetadataRoute } from "next"

import { BLOG_PATH, postPath } from "@/lib/blog/config"
import { POSTS, latestUpdate } from "@/lib/blog/posts"
import { SITE_URL } from "@/lib/config"
import { eventAlternates, eventPath, getPublishedEvents, isIndexable } from "@/lib/published-photos"
import { LOCALES, languageAlternates, type RouteKey } from "@/lib/i18n/config"

/**
 * lastModified es la fecha del último cambio de CONTENIDO de cada página:
 * actualizarla a mano al editar textos o fotos. Con la fecha del build
 * todas las URLs cambiaban en cada despliegue y Google deja de usar un
 * lastmod que no es fiable. La home y el portfolio avanzan solos cuando
 * Fran publica fotos. priority y changefreq se omiten: los ignora. Las páginas legales
 * llevan noindex y no se listan.
 */
const LAST_CONTENT_UPDATE: Record<RouteKey, string> = {
  home: "2026-12-27",
  portfolio: "2026-12-23",
  services: "2026-12-27",
  tarragona: "2026-12-28",
  barcelona: "2026-12-28",
  girona: "2026-12-28",
  videoTarragona: "2026-12-28",
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const events = await getPublishedEvents()
  const lastPhoto = (event: (typeof events)[number]) => event.photos[0].created_at.slice(0, 10)
  const latest = events.map(lastPhoto).sort().at(-1) ?? ""
  const updated = {
    ...LAST_CONTENT_UPDATE,
    home: latest > LAST_CONTENT_UPDATE.home ? latest : LAST_CONTENT_UPDATE.home,
    portfolio: latest > LAST_CONTENT_UPDATE.portfolio ? latest : LAST_CONTENT_UPDATE.portfolio,
  }

  const pages = (Object.keys(LAST_CONTENT_UPDATE) as RouteKey[]).flatMap((key) => {
    const languages = languageAlternates(key, SITE_URL)
    return LOCALES.map((lang) => ({
      url: languages[lang],
      lastModified: updated[key],
      alternates: { languages },
    }))
  })
  const eventPages = events.filter(isIndexable).flatMap((event) => {
    const languages = eventAlternates(event)
    return LOCALES.map((lang) => ({
      url: `${SITE_URL}${eventPath(event, lang)}`,
      lastModified: lastPhoto(event),
      alternates: { languages },
    }))
  })
  const blogPages = [
    { url: `${SITE_URL}${BLOG_PATH}`, lastModified: latestUpdate },
    ...POSTS.map((post) => ({ url: `${SITE_URL}${postPath(post.slug)}`, lastModified: post.updated })),
  ]
  return [...pages, ...eventPages, ...blogPages]
}
