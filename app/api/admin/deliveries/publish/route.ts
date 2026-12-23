import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { deliveryState } from "@/lib/deliveries"
import { DELIVERIES, fetchSummary } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { supabaseAdmin } from "@/lib/supabase-admin"

const DAY = 86_400_000

const publishSchema = z.object({
  id: z.string().uuid(),
  days: z.number().int().min(1).max(90),
  /** Null: ahora mismo. */
  at: z.string().datetime().nullable(),
  consent: z.literal(true),
})

/** Publica ahora o deja la fecha programada. Sirve también para cambiar una ya publicada. */
export async function POST(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = publishSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Falta la autorización de la pareja o los datos no son válidos", 400)
  const { id, days, at } = parsed.data

  try {
    const delivery = await fetchSummary(id)
    if (!delivery) return fail("Esa entrega ya no existe", 404)
    if (deliveryState(delivery) === "closed") return fail("La entrega ya se ha cerrado. Crea otra para volver a compartirla.", 409)
    if (delivery.photos + delivery.videos === 0) return fail("Sube antes las fotos o el vídeo", 409)
    if (delivery.unzipped > 0) return fail("Prepara antes los ZIP", 409)

    const now = Date.now()
    const isOpen = deliveryState(delivery) === "open"
    const start = isOpen ? Date.parse(delivery.published_at as string) : at ? Date.parse(at) : now
    if (start > now + 365 * DAY) return fail("La fecha está demasiado lejos", 400)
    // Una fecha programada que ya ha pasado cuenta como publicar ahora.
    const publishedAt = isOpen ? start : Math.max(start, now)
    const expiresAt = publishedAt + days * DAY
    if (expiresAt <= now) return fail("Con ese plazo ya estaría cerrada. Elige más días.", 400)

    const { error } = await supabaseAdmin()
      .from(DELIVERIES)
      .update({
        days,
        consent_at: delivery.consent_at ?? new Date(now).toISOString(),
        published_at: new Date(publishedAt).toISOString(),
        expires_at: new Date(expiresAt).toISOString(),
      })
      .eq("id", id)
    if (error) throw error
    return privateJson({ ok: true })
  } catch (error) {
    return unexpected("deliveries publish", error, "No se ha podido publicar la entrega")
  }
}

/** Vuelve a borrador: nadie puede entrar y los archivos no se borran. */
export async function DELETE(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"))
  if (!id.success) return fail("Entrega no válida", 400)
  const { error } = await supabaseAdmin()
    .from(DELIVERIES)
    .update({ published_at: null, expires_at: null })
    .eq("id", id.data)
    .is("purged_at", null)
  if (error) return unexpected("deliveries unpublish", error, "No se ha podido retirar la entrega")
  return privateJson({ ok: true })
}
