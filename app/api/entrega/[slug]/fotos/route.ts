import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { fetchPhotos } from "@/lib/deliveries-server"
import { openDelivery } from "@/lib/delivery-access"
import { privateJson } from "@/lib/delivery-guard"

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const from = z.coerce.number().int().min(0).max(100_000).safeParse(new URL(request.url).searchParams.get("desde") ?? 0)
  if (!from.success) return fail("Página no válida", 400)
  try {
    const delivery = await openDelivery((await params).slug)
    if (!delivery) return fail("La sesión ha caducado. Recarga la página.", 401)
    return privateJson({ photos: await fetchPhotos(delivery, from.data) })
  } catch (error) {
    return unexpected("entrega fotos", error, "No se han podido cargar más fotos")
  }
}
