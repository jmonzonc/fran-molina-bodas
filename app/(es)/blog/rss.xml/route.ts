import { BLOG_FEED, BLOG_PATH, postPath } from "@/lib/blog/config"
import { POSTS, latestUpdate } from "@/lib/blog/posts"
import { BUSINESS_INFO, SITE_URL } from "@/lib/config"

export const dynamic = "force-static"

const xml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const rfc822 = (date: string) => new Date(date).toUTCString()

export function GET() {
  const items = POSTS.map((post) => {
    const url = `${SITE_URL}${postPath(post.slug)}`
    return `<item><title>${xml(post.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${rfc822(post.published)}</pubDate><category>${xml(post.topic)}</category><description>${xml(post.description)}</description></item>`
  })
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(`Blog de ${BUSINESS_INFO.shortName}`)}</title><link>${SITE_URL}${BLOG_PATH}</link><description>Guías para organizar una boda en Tarragona: horarios, lugares y presupuestos.</description><language>es-ES</language><lastBuildDate>${rfc822(latestUpdate)}</lastBuildDate><atom:link href="${SITE_URL}${BLOG_FEED}" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>`
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
