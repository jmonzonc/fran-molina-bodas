import { BLOG_PATH, postPath } from "@/lib/blog/config"
import { POSTS } from "@/lib/blog/posts"
import { BUSINESS_INFO, DELIVERABLES, EMAIL, PHONE_DISPLAY, PRICING_DATA, SITE_URL } from "@/lib/config"
import { ROUTES } from "@/lib/i18n/config"
import { LOCATION_KEYS, LOCATION_LABELS } from "@/lib/location-links"

/** Resumen en Markdown (llmstxt.org). Sale de lib/config.ts: no escribir aquí precios ni plazos. */
export const dynamic = "force-static"

const link = (name: string, path: string, note?: string) => `- [${name}](${SITE_URL}${path})${note ? `: ${note}` : ""}`

export function GET() {
  const body = `# ${BUSINESS_INFO.name}

> ${BUSINESS_INFO.description}

- Teléfono y WhatsApp: ${PHONE_DISPLAY}
- Correo: ${EMAIL}
- Cobertura de boda: ${DELIVERABLES.coverageHours} horas o más, con más de ${DELIVERABLES.photosWedding} fotos editadas
- Entrega: avance en ${DELIVERABLES.previewHours} horas y galería completa entre ${DELIVERABLES.galleryWeeksMin} y ${DELIVERABLES.galleryWeeksMax} semanas

## Precios de partida, sin IVA

${PRICING_DATA.map((row) => `- ${row.service}: ${row.price}. ${row.description}`).join("\n")}

## Páginas principales

${[
  link("Servicios y precios", ROUTES.es.services),
  link("Portfolio", ROUTES.es.portfolio),
  ...LOCATION_KEYS.map((key) => link(LOCATION_LABELS.es[key], ROUTES.es[key])),
  link("Català", ROUTES.ca.home),
  link("English", ROUTES.en.home),
].join("\n")}

## Blog

${[link("Todas las entradas", BLOG_PATH), ...POSTS.map((post) => link(post.title, postPath(post.slug), post.description))].join("\n")}
`
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
