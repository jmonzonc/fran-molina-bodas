import { NextResponse } from "next/server"
import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { fetchFile } from "@/lib/deliveries-server"
import { openDelivery } from "@/lib/delivery-access"
import { attachment, objectKey, presign } from "@/lib/r2"

/** Lleva a la descarga en R2: los bytes no pasan por Vercel. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params
  if (!z.string().uuid().safeParse(id).success) return fail("Archivo no válido", 400)
  try {
    const delivery = await openDelivery(slug)
    // Sin acceso, a la portada de la entrega: allí se explica o se pide el código.
    if (!delivery) return NextResponse.redirect(new URL(`/entrega/${encodeURIComponent(slug)}`, request.url), 302)
    const file = await fetchFile(id)
    if (!file?.ready || file.delivery_id !== delivery.id) return fail("Este archivo ya no está disponible", 404)
    const url = await presign("GET", objectKey(delivery.id, file.id, "original"), {
      until: delivery.expires_at,
      query: { "response-content-disposition": attachment(file.name) },
    })
    return NextResponse.redirect(url, { status: 302, headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return unexpected("entrega descargar", error, "No se ha podido iniciar la descarga")
  }
}
