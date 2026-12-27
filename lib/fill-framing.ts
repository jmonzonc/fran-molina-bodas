import { sendJson } from "@/lib/admin-api"
import type { AdminEvent } from "@/lib/events"
import { findFraming } from "@/lib/find-framing"
import type { Framing } from "@/lib/framing"
import { panelImage } from "@/lib/panel-image"

const BATCH = 20

/**
 * Busca las caras de las fotos que aún no tienen encuadre, primero las que se
 * ven en la web. Una foto que falla se deja para la próxima visita.
 */
export async function fillFraming(events: AdminEvent[]): Promise<void> {
  const pending = events
    .flatMap(({ photos }) => photos)
    .filter(({ framing }) => !framing)
    .sort((a, b) => Number(b.visible) - Number(a.visible))

  for (let start = 0; start < pending.length; start += BATCH) {
    const photos: { id: string; framing: Framing }[] = []
    for (const photo of pending.slice(start, start + BATCH)) {
      try {
        const response = await fetch(panelImage(photo))
        if (response.ok) photos.push({ id: photo.id, framing: await findFraming(await response.blob()) })
      } catch {
        continue
      }
    }
    if (photos.length) await sendJson("PUT", "/api/admin/photos/framing", { photos, automatic: true })
  }
}
