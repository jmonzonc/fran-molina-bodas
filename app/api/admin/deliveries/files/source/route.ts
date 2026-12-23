import { NextResponse } from "next/server"
import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { fetchFile } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { objectKey, presign } from "@/lib/r2"

const schema = z.object({ id: z.string().uuid(), variant: z.enum(["original", "web"]), open: z.literal("1").nullable() })

/** URL de una foto ya subida, para meterla en un ZIP o verla en grande (open=1). */
export async function GET(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const query = new URL(request.url).searchParams
  const parsed = schema.safeParse({ id: query.get("id"), variant: query.get("variant"), open: query.get("open") })
  if (!parsed.success) return fail("Archivo no válido", 400)
  try {
    const file = await fetchFile(parsed.data.id)
    if (!file?.ready) return fail("El archivo ya no existe", 404)
    const url = await presign("GET", objectKey(file.delivery_id, file.id, parsed.data.variant))
    return parsed.data.open ? NextResponse.redirect(url, 302) : privateJson({ url })
  } catch (error) {
    return unexpected("delivery files source", error, "No se ha podido leer la foto")
  }
}
