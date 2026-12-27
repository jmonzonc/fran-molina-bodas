import { postJson } from "@/lib/admin-api"
import type { AdminEvent } from "@/lib/events"

// Unos 6 s de procesador por foto y 60 s de margen por petición.
const BATCH = 2

/** Primero las iniciales, que también salen en zonas y servicios; luego las visibles. */
const rank = ({ id, visible }: { id: string; visible: boolean }) => (id.startsWith("00000000-") ? 0 : visible ? 1 : 2)

/** Prepara las copias de las fotos que aún no las tienen. */
export async function fillSizes(events: AdminEvent[]): Promise<void> {
  const pending = events
    .flatMap(({ photos }) => photos)
    .filter(({ resized }) => !resized)
    .sort((a, b) => rank(a) - rank(b))
    .map(({ id }) => id)

  for (let start = 0; start < pending.length; start += BATCH) {
    await postJson("/api/admin/photos/sizes", { ids: pending.slice(start, start + BATCH) }).catch(() => undefined)
  }
}
