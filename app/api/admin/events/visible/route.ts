import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { MAX_VISIBLE } from "@/lib/events"
import { PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

const schema = z.object({
  id: z.string().uuid(),
  photoIds: z.array(z.string().uuid()).max(MAX_VISIBLE),
})

/** Deja en la web exactamente estas fotos del evento y guarda el resto. */
export async function PUT(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail(`Elige como máximo ${MAX_VISIBLE} fotos`, 400)
  const { id, photoIds } = parsed.data

  const photos = () => supabaseAdmin().from(PHOTOS_TABLE)
  const hide = photos().update({ visible: false }).eq("event_id", id).eq("visible", true)
  const { error: hideError } = await (photoIds.length ? hide.not("id", "in", `(${photoIds.join(",")})`) : hide)
  const { error } = hideError || !photoIds.length
    ? { error: hideError }
    : await photos().update({ visible: true }).eq("event_id", id).in("id", photoIds)
  if (error) return unexpected("events/visible PUT", error, "No se ha podido guardar la selección")
  return published({ ok: true })
}
