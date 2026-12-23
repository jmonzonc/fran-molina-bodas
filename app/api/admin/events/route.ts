import { NextResponse } from "next/server"
import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { fetchAdminEvents } from "@/lib/published-photos"
import { EVENTS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

const eventSchema = z.object({
  category: z.enum(["Preboda", "Boda", "Postboda"]),
  area: z.string().trim().min(2).max(60),
  venue: z.string().trim().min(2).max(80),
})

const changeSchema = z.union([
  eventSchema.extend({ id: z.string().uuid() }).strict(),
  z.object({ id: z.string().uuid(), cover_id: z.string().uuid() }).strict(),
])

export async function GET() {
  const denied = await guard()
  if (denied) return denied
  try {
    return NextResponse.json({ events: await fetchAdminEvents() }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    return unexpected("events GET", error, "No se han podido cargar las fotos")
  }
}

export async function POST(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = eventSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Faltan datos del evento o no son válidos", 400)

  const { data, error } = await supabaseAdmin().from(EVENTS_TABLE).insert(parsed.data).select("id").single<{ id: string }>()
  if (error) return unexpected("events POST", error, "No se ha podido crear el evento")
  return NextResponse.json({ id: data.id }, { status: 201 })
}

/** Corrige los datos del evento o cambia su portada. */
export async function PATCH(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = changeSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Faltan datos del evento o no son válidos", 400)

  const { id, ...change } = parsed.data
  const { error } = await supabaseAdmin().from(EVENTS_TABLE).update(change).eq("id", id)
  if (error) return unexpected("events PATCH", error, "No se ha podido guardar el cambio")
  return published({ ok: true })
}
