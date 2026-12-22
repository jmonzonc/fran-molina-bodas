import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"
import { z } from "zod"

import { isAdminRequest } from "@/lib/admin-session"
import { PHOTOS_TAG, fetchPhotos, publicPhotoUrl, type PublishedPhoto } from "@/lib/published-photos"
import { PHOTOS_BUCKET, PHOTOS_TABLE, isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-admin"

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((value) => value || null)

const photoSchema = z.object({
  path: z.string().regex(/^[0-9a-f-]{36}\.jpg$/),
  category: z.enum(["Preboda", "Boda", "Postboda"]),
  area: z.string().trim().min(2).max(60),
  venue: optionalText(80),
  caption: optionalText(140),
  consent: z.literal(true),
})

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })
const withUrl = (photo: PublishedPhoto) => ({ ...photo, url: publicPhotoUrl(photo.path) })

async function guard() {
  if (!(await isAdminRequest())) return fail("Sesión caducada", 401)
  if (!isSupabaseConfigured()) return fail("Falta configurar SUPABASE_SECRET_KEY en Vercel", 503)
  return null
}

export async function GET() {
  const denied = await guard()
  if (denied) return denied
  try {
    const photos = await fetchPhotos()
    return NextResponse.json({ photos: photos.map(withUrl) }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("photos GET", error)
    return fail("No se han podido cargar las fotos publicadas", 502)
  }
}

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

  const { data, error } = await supabase
    .from(PHOTOS_TABLE)
    .insert(photo)
    .select("id, path, category, area, venue, caption, created_at")
    .single<PublishedPhoto>()
  if (error) {
    console.error("photos POST", error)
    await bucket.remove([photo.path])
    return fail("No se ha podido guardar la foto", 502)
  }

  revalidateTag(PHOTOS_TAG, { expire: 0 })
  return NextResponse.json({ photo: withUrl(data) }, { status: 201 })
}

export async function DELETE(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"))
  if (!id.success) return fail("Foto no válida", 400)

  const supabase = supabaseAdmin()
  const { data, error } = await supabase
    .from(PHOTOS_TABLE)
    .select("path")
    .eq("id", id.data)
    .maybeSingle<{ path: string }>()
  if (error) {
    console.error("photos DELETE", error)
    return fail("No se ha podido quitar la foto", 502)
  }

  if (data) {
    // Primero el archivo: si algo falla a medias, la fila sigue ahí y se puede reintentar.
    const { error: fileError } = await supabase.storage.from(PHOTOS_BUCKET).remove([data.path])
    const { error: rowError } = fileError
      ? { error: fileError }
      : await supabase.from(PHOTOS_TABLE).delete().eq("id", id.data)
    if (rowError) {
      console.error("photos DELETE", rowError)
      return fail("No se ha podido quitar la foto", 502)
    }
  }

  revalidateTag(PHOTOS_TAG, { expire: 0 })
  return NextResponse.json({ ok: true })
}
