import { NextResponse } from "next/server"
import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { STORED_PHOTO, deletePhotos, type StoredPhoto } from "@/lib/delete-photos"
import { fetchAdminEvents } from "@/lib/published-photos"
import { EVENTS_TABLE, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"
import { MAX_TRANSLATION, completeTranslations } from "@/lib/translate"

const translation = z.string().trim().max(MAX_TRANSLATION)

const eventSchema = z.object({
  category: z.enum(["Preboda", "Boda", "Postboda"]),
  area: z.string().trim().min(2).max(60),
  venue: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(140),
  ca: translation,
  en: translation,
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

  const { row, translated } = await toRow(parsed.data)
  const { data, error } = await supabaseAdmin()
    .from(EVENTS_TABLE)
    .insert(row)
    .select("id")
    .single<{ id: string }>()
  if (error) return unexpected("events POST", error, "No se ha podido crear el evento")
  return NextResponse.json({ id: data.id, translated }, { status: 201 })
}

/** La frase se guarda en los tres idiomas; el nombre del sitio es el mismo en todos. */
async function toRow({ ca, en, ...details }: z.infer<typeof eventSchema>) {
  const { values, translated } = await completeTranslations(details.description, { ca, en })
  return { row: { ...details, translations: values && { description: values } }, translated }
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

  const { row, translated } = await toRow(change)
  return (await save(row)) ?? published({ translated })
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

const BATCH = 100

/** Elimina el evento con todas sus fotos. Si falla a medias, se puede repetir para terminar. */
export async function DELETE(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"))
  if (!id.success) return fail("Evento no válido", 400)

  const supabase = supabaseAdmin()
  let deleted = 0
  try {
    for (;;) {
      const { data, error } = await supabase
        .from(PHOTOS_TABLE)
        .select(STORED_PHOTO)
        .eq("event_id", id.data)
        .limit(BATCH)
        .overrideTypes<StoredPhoto[], { merge: false }>()
      if (error) throw error
      if (!data.length) break
      await deletePhotos(data)
      deleted += data.length
    }
    const { error } = await supabase.from(EVENTS_TABLE).delete().eq("id", id.data)
    if (error) throw error
  } catch (error) {
    if (!deleted) return unexpected("events DELETE", error, "No se ha podido eliminar el evento")
    console.error("events DELETE", error)
    return published({ error: "Se han borrado parte de las fotos. Vuelve a eliminar el evento para terminar." }, 502)
  }
  return published({ ok: true })
}
