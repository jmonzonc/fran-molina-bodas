import { fail, unexpected } from "@/lib/admin-guard"
import { deliveryState } from "@/lib/deliveries"
import { fetchDeliveryBySlug } from "@/lib/deliveries-server"
import { privateJson } from "@/lib/delivery-guard"
import { codeMatches, deliveryCookie, deliveryToken } from "@/lib/delivery-session"

/** Cambia el código por la cookie que da acceso a esta entrega hasta que caduque. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const body: { code?: unknown } | null = await request.json().catch(() => null)
  if (typeof body?.code !== "string" || body.code.length > 40) return fail("Escribe el código", 400)

  try {
    const delivery = await fetchDeliveryBySlug(slug)
    if (!delivery || deliveryState(delivery) !== "open") return fail("Esta entrega no está disponible ahora", 404)
    if (!codeMatches(delivery, body.code)) return fail("Ese código no es el de esta boda. Revísalo y prueba otra vez.", 403)

    const response = privateJson({ ok: true })
    response.cookies.set(deliveryCookie(delivery), deliveryToken(delivery), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(delivery.expires_at as string),
    })
    return response
  } catch (error) {
    return unexpected("entrega POST", error, "No se ha podido entrar. Inténtalo de nuevo en un momento.")
  }
}
