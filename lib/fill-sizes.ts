import { postJson } from "@/lib/admin-api"
import type { AdminEvent } from "@/lib/events"

// Unos 6 s de procesador por foto y 60 s de margen por petición.
const BATCH = 2

/** Prepara las copias de las fotos que aún no las tienen, primero las que se ven en la web. */
export async function fillSizes(events: AdminEvent[]): Promise<void> {
  const pending = events
    .flatMap(({ photos }) => photos)
    .filter(({ resized }) => !resized)
    .sort((a, b) => Number(b.visible) - Number(a.visible))
    .map(({ id }) => id)

  for (let start = 0; start < pending.length; start += BATCH) {
    await postJson("/api/admin/photos/sizes", { ids: pending.slice(start, start + BATCH) }).catch(() => undefined)
  }
}
