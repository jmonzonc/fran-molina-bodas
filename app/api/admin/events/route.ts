import { NextResponse } from "next/server"
import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { fetchAdminEvents } from "@/lib/published-photos"
import { EVENTS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"
import { MAX_TRANSLATION, completeTranslations } from "@/lib/translate"

const eventSchema = z.object({
  category: z.enum(["Preboda", "Boda", "Postboda"]),
  area: z.string().trim().min(2).max(60),
  venue: z.string().trim().min(2).max(80),
})

const translation = z.string().trim().max(MAX_TRANSLATION)

const changeSchema = z.union([
  eventSchema.extend({ id: z.string().uuid(), ca: translation, en: translation }).strict(),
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

  const { values, translated } = await completeTranslations(parsed.data.venue, "venue")
  const { data, error } = await supabaseAdmin()
    .from(EVENTS_TABLE)
    .insert({ ...parsed.data, translations: values && { venue: values } })
    .select("id")
    .single<{ id: string }>()
  if (error) return unexpected("events POST", error, "No se ha podido crear el evento")
  return NextResponse.json({ id: data.id, translated }, { status: 201 })
}

/** Corrige los datos del evento o cambia su portada. */
export async function PATCH(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = changeSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Faltan datos del evento o no son válidos", 400)

  const { id, ...change } = parsed.data
  const save = async (row: object) => {
    const { error } = await supabaseAdmin().from(EVENTS_TABLE).update(row).eq("id", id)
    return error && unexpected("events PATCH", error, "No se ha podido guardar el cambio")
  }
  if ("cover_id" in change) return (await save(change)) ?? published({ ok: true })

  const { ca, en, ...details } = change
  const { values, translated } = await completeTranslations(details.venue, "venue", { ca, en })
  return (await save({ ...details, translations: values && { venue: values } })) ?? published({ translated })
}

/** Guarda el orden en que salen los eventos en la web. */
export async function PUT(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = z.object({ ids: z.array(z.string().uuid()).min(1).max(500) }).safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Orden no válido", 400)

  const supabase = supabaseAdmin()
  const results = await Promise.all(
    parsed.data.ids.map((id, index) => supabase.from(EVENTS_TABLE).update({ position: index + 1 }).eq("id", id)),
  )
  const failed = results.find(({ error }) => error)
  if (failed) return unexpected("events PUT", failed.error, "No se ha podido guardar el orden")
  return published({ ok: true })
}
