import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { framingSchema } from "@/lib/framing-schema"
import { PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

const bodySchema = z.object({
  photos: z.array(z.object({ id: z.string().uuid(), framing: framingSchema })).min(1).max(50),
  /** Encuadre calculado: no sustituye a uno ya guardado, que puede ser manual. */
  automatic: z.boolean(),
})

/** Guarda el punto de las fotos que no debe quedar cortado. */
export async function PUT(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Encuadre no válido", 400)

  const { photos, automatic } = parsed.data
  const supabase = supabaseAdmin()
  const results = await Promise.all(
    photos.map(({ id, framing }) => {
      const update = supabase.from(PHOTOS_TABLE).update({ framing }).eq("id", id)
      return automatic ? update.is("framing", null) : update
    }),
  )
  const failed = results.find(({ error }) => error)
  if (failed) return unexpected("photos/framing PUT", failed.error, "No se ha podido guardar el encuadre")
  return published({ ok: true })
}
