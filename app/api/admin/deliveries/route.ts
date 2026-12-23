import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { DELIVERIES, fetchDeliveries, removeAllFiles } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { newCode, newSlug } from "@/lib/delivery-session"
import { supabaseAdmin } from "@/lib/supabase-admin"

export const maxDuration = 60

const detailsSchema = z.object({
  title: z.string().trim().min(2).max(80),
  event_date: z.string().date().nullable(),
})

const changeSchema = z.union([
  detailsSchema.extend({ id: z.string().uuid() }).strict(),
  z.object({ id: z.string().uuid(), cover_id: z.string().uuid() }).strict(),
  z.object({ id: z.string().uuid(), renew_code: z.literal(true) }).strict(),
])

export async function GET() {
  const denied = await deliveryGuard()
  if (denied) return denied
  try {
    return privateJson({ deliveries: await fetchDeliveries() })
  } catch (error) {
    return unexpected("deliveries GET", error, "No se han podido cargar las entregas")
  }
}

export async function POST(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = detailsSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Faltan los nombres o la fecha no es válida", 400)

  const { data, error } = await supabaseAdmin()
    .from(DELIVERIES)
    .insert({ ...parsed.data, slug: newSlug(parsed.data.title), code: newCode() })
    .select("id")
    .single<{ id: string }>()
  if (error) return unexpected("deliveries POST", error, "No se ha podido crear la entrega")
  return privateJson({ id: data.id }, 201)
}

/** Corrige los datos, cambia la portada o renueva el código. El enlace no cambia nunca. */
export async function PATCH(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = changeSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Faltan datos de la entrega o no son válidos", 400)

  const { id, ...rest } = parsed.data
  const change = "renew_code" in rest ? { code: newCode() } : rest
  const { error } = await supabaseAdmin().from(DELIVERIES).update(change).eq("id", id)
  if (error) return unexpected("deliveries PATCH", error, "No se ha podido guardar el cambio")
  return privateJson({ ok: true })
}

export async function DELETE(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"))
  if (!id.success) return fail("Entrega no válida", 400)
  try {
    await removeAllFiles(id.data)
    const { error } = await supabaseAdmin().from(DELIVERIES).delete().eq("id", id.data)
    if (error) throw error
    return privateJson({ ok: true })
  } catch (error) {
    return unexpected("deliveries DELETE", error, "No se ha podido borrar la entrega. Inténtalo de nuevo.")
  }
}
