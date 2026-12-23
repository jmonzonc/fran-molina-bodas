import type { Locale } from "@/lib/i18n/config"
import { getContent } from "@/lib/i18n/content"
import { FALLBACK_EVENTS, portfolioById, type EventCard } from "@/lib/portfolio-data"
import { getPublishedEvents, toEventCard } from "@/lib/published-photos"

function fallbackCards(lang: Locale): EventCard[] {
  const texts = getContent(lang).portfolio
  return FALLBACK_EVENTS.map(({ id, category, venue, area, photoIds }) => {
    const photos = portfolioById(photoIds).map(({ id: photoId, image }) => ({ id: photoId, category, image, ...texts[photoId] }))
    return { id, category, title: venue ?? area, area: venue ? area : "", count: photos.length, cover: photos[0], photos }
  })
}

/** Eventos para la home y /portfolio, en el orden elegido en /admin. */
export async function getEventCards(lang: Locale): Promise<EventCard[]> {
  const events = await getPublishedEvents()
  return events.length ? events.map((event) => toEventCard(event, lang)) : fallbackCards(lang)
}
