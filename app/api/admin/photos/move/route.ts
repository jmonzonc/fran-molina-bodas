import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { MAX_VISIBLE, spread } from "@/lib/events"
import { EVENTS_TABLE, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

const schema = z.object({
  from: z.string().uuid(),
  to: z.string().uuid(),
  /** En el orden en que salen en la web. */
  photoIds: z.array(z.string().uuid()).min(1).max(200),
})

/** Pasa fotos a otro evento; allí se enseñan hasta completar el máximo. */
export async function POST(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Elige entre 1 y 200 fotos y el evento de destino", 400)
  const { from, to, photoIds } = parsed.data
  if (from === to) return fail("Las fotos ya están en ese evento", 400)

  const supabase = supabaseAdmin()
  const photos = () => supabase.from(PHOTOS_TABLE)
  const message = "No se han podido mover las fotos"

  const { count, error: countError } = await photos()
    .select("id", { count: "exact", head: true })
    .eq("event_id", to)
    .eq("visible", true)
  if (countError) return unexpected("photos/move count", countError, message)

  const { error } = await photos().update({ event_id: to, visible: false }).eq("event_id", from).in("id", photoIds)
  if (error) return unexpected("photos/move", error, message)

  const chosen = spread(photoIds.length, MAX_VISIBLE - (count ?? 0))
  const show = photoIds.filter((_, index) => chosen.has(index))
  if (show.length) {
    const { error: showError } = await photos().update({ visible: true }).eq("event_id", to).in("id", show)
    if (showError) return unexpected("photos/move show", showError, "Las fotos se han movido, pero están ocultas")
  }

  // La portada no puede quedarse en otro evento, ni un evento sin fotos.
  await supabase.from(EVENTS_TABLE).update({ cover_id: null }).eq("id", from).in("cover_id", photoIds)
  const { count: left } = await photos().select("id", { count: "exact", head: true }).eq("event_id", from)
  if (left === 0) await supabase.from(EVENTS_TABLE).delete().eq("id", from)

  return published({ ok: true })
}
