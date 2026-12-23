import { revalidateTag } from "next/cache"
import { NextResponse } from "next/server"

import { isAdminRequest } from "@/lib/admin-session"
import { PHOTOS_TAG } from "@/lib/published-photos"
import { isSupabaseConfigured } from "@/lib/supabase-admin"

export const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/** Respuesta de rechazo si no hay sesión o falta la clave; null si se puede seguir. */
export async function guard() {
  if (!(await isAdminRequest())) return fail("Sesión caducada", 401)
  if (!isSupabaseConfigured()) return fail("Falta configurar SUPABASE_SECRET_KEY en Vercel", 503)
  return null
}

/** Escritura hecha: la web se regenera con los datos nuevos. */
export function published<T extends object>(body: T, status = 200) {
  revalidateTag(PHOTOS_TAG, { expire: 0 })
  return NextResponse.json(body, { status })
}

export function unexpected(where: string, error: unknown, message: string) {
  console.error(where, error)
  return fail(message, 502)
}
