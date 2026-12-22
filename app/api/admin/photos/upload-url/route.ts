import { randomUUID } from "crypto"
import { NextResponse } from "next/server"

import { isAdminRequest } from "@/lib/admin-session"
import { PHOTOS_BUCKET, isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase-admin"

/** URL de un solo uso para que el navegador suba la foto directa a Supabase. */
export async function POST() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "Sesión caducada" }, { status: 401 })
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Falta configurar SUPABASE_SECRET_KEY en Vercel" }, { status: 503 })
  }

  const path = `${randomUUID()}.jpg`
  const { data, error } = await supabaseAdmin().storage.from(PHOTOS_BUCKET).createSignedUploadUrl(path)
  if (error) {
    console.error("photos/upload-url", error)
    return NextResponse.json({ error: "Supabase no ha aceptado la subida" }, { status: 502 })
  }
  return NextResponse.json({ path, signedUrl: data.signedUrl })
}
