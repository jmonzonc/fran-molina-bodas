import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { MAX_VISIBLE } from "@/lib/events"
import { EVENTS_TABLE, PHOTOS_BUCKET, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

const caption = z.string().trim().max(140).optional().transform((value) => value || null)

const photoSchema = z.object({
  path: z.string().regex(/^[0-9a-f-]{36}\.jpg$/),
  event_id: z.string().uuid(),
  caption,
  visible: z.boolean(),
  consent: z.literal(true),
})

export async function POST(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = photoSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Faltan datos de la foto o no son válidos", 400)
  const { consent: _consent, ...photo } = parsed.data

  const supabase = supabaseAdmin()
  const bucket = supabase.storage.from(PHOTOS_BUCKET)
  const { error: missing } = await bucket.info(photo.path)
  if (missing) return fail("La foto no ha llegado al almacenamiento", 409)

  if (photo.visible) {
    const { count, error } = await supabase
      .from(PHOTOS_TABLE)
      .select("id", { count: "exact", head: true })
      .eq("event_id", photo.event_id)
      .eq("visible", true)
    if (error || (count ?? 0) >= MAX_VISIBLE) photo.visible = false
  }

  const { data, error } = await supabase.from(PHOTOS_TABLE).insert(photo).select("id").single<{ id: string }>()
  if (error) {
    await bucket.remove([photo.path])
    return unexpected("photos POST", error, "No se ha podido guardar la foto")
  }
  return published({ id: data.id }, 201)
}

/** Cambia el texto de la foto. Sus traducciones eran del texto anterior y se retiran. */
export async function PATCH(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = z.object({ id: z.string().uuid(), caption }).safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("El texto puede tener hasta 140 caracteres", 400)

  const { id, caption: text } = parsed.data
  const { error } = await supabaseAdmin().from(PHOTOS_TABLE).update({ caption: text, translations: null }).eq("id", id)
  if (error) return unexpected("photos PATCH", error, "No se ha podido guardar el texto")
  return published({ ok: true })
}

export async function DELETE(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"))
  if (!id.success) return fail("Foto no válida", 400)

  const supabase = supabaseAdmin()
  const { data, error } = await supabase
    .from(PHOTOS_TABLE)
    .select("path, source_url, event_id")
    .eq("id", id.data)
    .maybeSingle<{ path: string; source_url: string | null; event_id: string | null }>()
  if (error) return unexpected("photos DELETE", error, "No se ha podido borrar la foto")

  if (data) {
    // Primero el archivo: si algo falla a medias, la fila sigue ahí y se puede reintentar.
    // Las fotos iniciales las usan otras páginas: su archivo no se toca.
    const { error: fileError } = data.source_url
      ? { error: null }
      : await supabase.storage.from(PHOTOS_BUCKET).remove([data.path])
    const { error: rowError } = fileError
      ? { error: fileError }
      : await supabase.from(PHOTOS_TABLE).delete().eq("id", id.data)
    if (rowError) return unexpected("photos DELETE", rowError, "No se ha podido borrar la foto")

    if (data.event_id) {
      const { count } = await supabase
        .from(PHOTOS_TABLE)
        .select("id", { count: "exact", head: true })
        .eq("event_id", data.event_id)
      if (count === 0) await supabase.from(EVENTS_TABLE).delete().eq("id", data.event_id)
    }
  }
  return published({ ok: true })
}
