import { ROUTES, type Locale, type RouteKey } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { SITE_URL } from "@/lib/config"
import { LAST_CONTENT_UPDATE } from "@/lib/content-dates"
import { VIDEO_IDS } from "@/lib/locations"

/**
 * JSON-LD compartido entre páginas. El shell solo emite las entidades del
 * sitio (Person, LocalBusiness, WebSite); lo demás se declara en la página
 * donde el contenido es visible.
 */

export const IN_LANGUAGE: Record<Locale, string> = { es: "es-ES", ca: "ca-ES", en: "en-GB" }

export function faqSchema(faqs: { question: string; answer: string }[], lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: IN_LANGUAGE[lang],
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  }
}

/** La página y cuándo cambió su contenido por última vez. */
export function webPageSchema(key: RouteKey, lang: Locale, name: string, description: string) {
  const url = `${SITE_URL}${key === "home" && lang === "es" ? "" : ROUTES[lang][key]}`
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#pagina`,
    url,
    name,
    description,
    inLanguage: IN_LANGUAGE[lang],
    dateModified: LAST_CONTENT_UPDATE[key],
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#business` },
  }
}

/** Migas desde la home del idioma hasta la página actual. */
export function breadcrumbSchema(lang: Locale, trail: { name: string; path: string }[]) {
  const home = { name: getDict(lang).serviciosPage.breadcrumbHome, path: lang === "es" ? "" : ROUTES[lang].home }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [home, ...trail].map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  }
}

export function youtubeVideoSchema(video: { videoId: string; name: string; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.name,
    description: video.description,
    thumbnailUrl: `https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg`,
    uploadDate: "2026-03-23",
    embedUrl: `https://www.youtube.com/embed/${video.videoId}`,
    publisher: { "@id": `${SITE_URL}/#business` },
  }
}

export const SERVICE_VIDEOS = [
  youtubeVideoSchema({
    videoId: VIDEO_IDS.sde,
    name: "Ejemplo de Same Day Edit — Fran Momarch Bodas",
    description:
      "Ejemplo real de un Same Day Edit: resumen editado el mismo día de la boda para proyectar durante el banquete, con los momentos vividos horas antes.",
  }),
  youtubeVideoSchema({
    videoId: VIDEO_IDS.ceremonia,
    name: "Ejemplo de ceremonia editada — Fran Momarch Bodas",
    description:
      "Ejemplo real de una ceremonia de boda completamente editada, entregada en la galería online privada de los novios.",
  }),
]
