import { NextResponse } from "next/server"
import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { MAX_BATCH } from "@/lib/deliveries"
import { DELIVERY_FILES, fetchFile } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { objectKey, presign } from "@/lib/r2"
import { supabaseAdmin } from "@/lib/supabase-admin"

const schema = z.object({ id: z.string().uuid(), open: z.literal("1").nullable() })

/** URL de la copia ligera de una foto, para meterla en un ZIP o verla en grande (open=1). */
export async function GET(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const query = new URL(request.url).searchParams
  const parsed = schema.safeParse({ id: query.get("id"), open: query.get("open") })
  if (!parsed.success) return fail("Archivo no válido", 400)
  try {
    const file = await fetchFile(parsed.data.id)
    if (!file?.ready) return fail("El archivo ya no existe", 404)
    const url = await presign("GET", objectKey(file.delivery_id, file.id, "web"))
    return parsed.data.open ? NextResponse.redirect(url, 302) : privateJson({ url })
  } catch (error) {
    return unexpected("delivery files source", error, "No se ha podido leer la foto")
  }
}

const batchSchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(MAX_BATCH) })

/** Lo mismo para muchas fotos: las URLs de sus copias ligeras, por id. */
export async function POST(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = batchSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Fotos no válidas", 400)
  try {
    const { data, error } = await supabaseAdmin()
      .from(DELIVERY_FILES)
      .select("id, delivery_id")
      .eq("ready", true)
      .in("id", parsed.data.ids)
      .overrideTypes<{ id: string; delivery_id: string }[], { merge: false }>()
    if (error) throw error
    const urls = await Promise.all(data.map(async ({ id, delivery_id }) => [id, await presign("GET", objectKey(delivery_id, id, "web"))]))
    return privateJson({ urls: Object.fromEntries(urls) })
  } catch (error) {
    return unexpected("delivery files source POST", error, "No se han podido leer las fotos")
  }
}
