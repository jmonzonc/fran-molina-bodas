import { revalidateTag } from "next/cache"
import { after } from "next/server"
import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { STORED_PHOTO, deletePhotos, type StoredPhoto } from "@/lib/delete-photos"
import { MAX_VISIBLE } from "@/lib/events"
import { framingSchema } from "@/lib/framing-schema"
import { PHOTOS_TAG } from "@/lib/published-photos"
import { resizePhoto } from "@/lib/resize-photos"
import { EVENTS_TABLE, PHOTOS_BUCKET, PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"
import { MAX_TRANSLATION, completeTranslations } from "@/lib/translate"

export const maxDuration = 60

const caption = z.string().trim().max(140).optional().transform((value) => value || null)

const photoSchema = z.object({
  path: z.string().regex(/^[0-9a-f-]{36}\.jpg$/),
  event_id: z.string().uuid(),
  caption,
  visible: z.boolean(),
  consent: z.literal(true),
  framing: framingSchema.nullable(),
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

  const { values, translated } = await completeTranslations(photo.caption)
  const { data, error } = await supabase
    .from(PHOTOS_TABLE)
    .insert({ ...photo, translations: values && { caption: values } })
    .select("id")
    .single<{ id: string }>()
  if (error) {
    await bucket.remove([photo.path])
    return unexpected("photos POST", error, "No se ha podido guardar la foto")
  }
  // Sin hacer esperar a quien sube. Si falla, el panel lo repite en la próxima visita.
  after(async () => {
    try {
      await resizePhoto({ id: data.id, path: photo.path, source_url: null })
      revalidateTag(PHOTOS_TAG, { expire: 0 })
    } catch (reason) {
      console.error("photos POST sizes", data.id, reason)
    }
  })
  return published({ id: data.id, translated }, 201)
}

const translation = z.string().trim().max(MAX_TRANSLATION)
const captionSchema = z.object({ id: z.string().uuid(), caption, ca: translation, en: translation })

/** Cambia el texto de la foto en los tres idiomas. */
export async function PATCH(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = captionSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail(`El texto puede tener hasta 140 caracteres, y sus traducciones hasta ${MAX_TRANSLATION}`, 400)

  const { id, caption: text, ca, en } = parsed.data
  const message = "No se ha podido guardar el texto"
  const photos = () => supabaseAdmin().from(PHOTOS_TABLE)
  const { data: current, error: readError } = await photos()
    .select("caption, translations")
    .eq("id", id)
    .maybeSingle<{ caption: string | null; translations: { alt?: object } | null }>()
  if (readError) return unexpected("photos PATCH", readError, message)
  if (!current) return fail("Esta foto ya no existe. Recarga la página", 404)

  const { values, translated } = await completeTranslations(text, { ca, en })
  // La descripción para buscadores acompañaba al texto anterior: si cambia, deja de valer.
  const alt = text === current.caption ? current.translations?.alt : undefined
  const translations = alt || values ? { ...(alt && { alt }), ...(values && { caption: values }) } : null
  const { error } = await photos().update({ caption: text, translations }).eq("id", id)
  if (error) return unexpected("photos PATCH", error, message)
  return published({ translated })
}

const deleteSchema = z.object({ event_id: z.string().uuid(), ids: z.array(z.string().uuid()).min(1).max(100) })

/** Borra fotos de un evento. Si se queda sin ninguna, el evento también desaparece. */
export async function DELETE(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = deleteSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Elige entre 1 y 100 fotos", 400)

  const { event_id, ids } = parsed.data
  const supabase = supabaseAdmin()
  try {
    const { data, error } = await supabase
      .from(PHOTOS_TABLE)
      .select(STORED_PHOTO)
      .eq("event_id", event_id)
      .in("id", ids)
      .overrideTypes<StoredPhoto[], { merge: false }>()
    if (error) throw error
    await deletePhotos(data)
  } catch (error) {
    return unexpected("photos DELETE", error, "No se han podido borrar las fotos")
  }

  const { count } = await supabase.from(PHOTOS_TABLE).select("id", { count: "exact", head: true }).eq("event_id", event_id)
  if (count === 0) await supabase.from(EVENTS_TABLE).delete().eq("id", event_id)
  return published({ ok: true })
}
