import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/** Solo servidor: usa la clave secreta. No importar desde componentes cliente. */
export const SUPABASE_URL = process.env.SUPABASE_URL || "https://clmmicwprzdhnkbeczoi.supabase.co"
export const PHOTOS_BUCKET = "portfolio"
export const PHOTOS_TABLE = "portfolio_photos"
export const EVENTS_TABLE = "portfolio_events"

export const isSupabaseConfigured = () => Boolean(process.env.SUPABASE_SECRET_KEY)

export function supabaseAdmin(): SupabaseClient {
  const key = process.env.SUPABASE_SECRET_KEY
  if (!key) throw new Error("SUPABASE_SECRET_KEY no configurada")
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(10_000) }),
    },
  })
}
