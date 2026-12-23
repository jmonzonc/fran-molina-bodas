/**
 * Idiomas del sitio.
 *
 * El castellano vive en la raíz (URLs actuales intactas, sin redirecciones
 * ni pérdida de SEO); catalán e inglés cuelgan de /ca y /en. Cada idioma
 * tiene su propio root layout (route groups), así <html lang> es correcto
 * en el HTML estático sin depender de cabeceras ni de un proxy.
 */
export const LOCALES = ["es", "ca", "en"] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = "es"

export const LOCALE_LABEL: Record<Locale, string> = {
  es: "Español",
  ca: "Català",
  en: "English",
}

export const OG_LOCALE: Record<Locale, string> = {
  es: "es_ES",
  ca: "ca_ES",
  en: "en_GB",
}

/** Rutas traducidas: home, servicios, portfolio y páginas de ubicación. */
export const ROUTES = {
  es: {
    home: "/",
    services: "/servicios",
    portfolio: "/portfolio",
    tarragona: "/fotografo-bodas-tarragona",
    barcelona: "/fotografo-bodas-barcelona",
    girona: "/fotografo-bodas-girona",
    videoTarragona: "/video-boda-tarragona",
  },
  ca: {
    home: "/ca",
    services: "/ca/serveis",
    portfolio: "/ca/portfoli",
    tarragona: "/ca/fotograf-casaments-tarragona",
    barcelona: "/ca/fotograf-casaments-barcelona",
    girona: "/ca/fotograf-casaments-girona",
    videoTarragona: "/ca/video-casaments-tarragona",
  },
  en: {
    home: "/en",
    services: "/en/services",
    portfolio: "/en/portfolio",
    tarragona: "/en/wedding-photographer-tarragona",
    barcelona: "/en/wedding-photographer-barcelona",
    girona: "/en/wedding-photographer-girona",
    videoTarragona: "/en/wedding-videographer-tarragona",
  },
} as const satisfies Record<Locale, Record<string, string>>

export type RouteKey = keyof (typeof ROUTES)["es"]

/** Ancla dentro de la home de un idioma: "/#contacto", "/ca#contacto"… */
export function homeAnchor(lang: Locale, id: string) {
  return lang === "es" ? `/#${id}` : `${ROUTES[lang].home}#${id}`
}

/** Idioma a partir de una ruta (para el selector en client components). */
export function localeFromPath(pathname: string): Locale {
  if (pathname === "/ca" || pathname.startsWith("/ca/")) return "ca"
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en"
  return "es"
}

/** Página equivalente en otro idioma; si no existe, su home. */
export function equivalentPath(pathname: string, to: Locale): string {
  const from = localeFromPath(pathname)
  for (const key of Object.keys(ROUTES[from]) as RouteKey[]) {
    if (ROUTES[from][key] === pathname) return ROUTES[to][key]
  }
  // Los eventos comparten enlace en los tres idiomas; solo cambia la carpeta.
  const portfolio = `${ROUTES[from].portfolio}/`
  if (pathname.startsWith(portfolio)) return `${ROUTES[to].portfolio}/${pathname.slice(portfolio.length)}`
  return ROUTES[to].home
}

/** alternates.languages para metadata (hreflang). */
export function languageAlternates(key: RouteKey, siteUrl: string) {
  return {
    es: `${siteUrl}${ROUTES.es[key] === "/" ? "" : ROUTES.es[key]}`,
    ca: `${siteUrl}${ROUTES.ca[key]}`,
    en: `${siteUrl}${ROUTES.en[key]}`,
    "x-default": `${siteUrl}${ROUTES.es[key] === "/" ? "" : ROUTES.es[key]}`,
  }
}
