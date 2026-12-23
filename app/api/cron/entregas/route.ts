import { unexpected } from "@/lib/admin-guard"
import { purgeExpired } from "@/lib/deliveries-server"
import { privateJson } from "@/lib/delivery-guard"
import { isR2Configured } from "@/lib/r2"
import { isSupabaseConfigured } from "@/lib/supabase-admin"

export const maxDuration = 60
export const dynamic = "force-dynamic"

/**
 * Limpieza diaria (vercel.json). No pide clave a propósito: solo borra lo que
 * ya ha caducado, así que llamarla de más no cambia nada.
 */
export async function GET() {
  if (!isSupabaseConfigured() || !isR2Configured()) return privateJson({ skipped: true })
  try {
    const { failed } = await purgeExpired()
    return privateJson({ ok: failed === 0 }, failed ? 500 : 200)
  } catch (error) {
    return unexpected("cron entregas", error, "La limpieza ha fallado")
  }
}
