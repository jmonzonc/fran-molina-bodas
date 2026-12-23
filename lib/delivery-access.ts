import { deliveryState, type Delivery } from "@/lib/deliveries"
import { fetchDeliveryBySlug } from "@/lib/deliveries-server"
import { hasAccess } from "@/lib/delivery-session"

/** La entrega, solo si está abierta y quien pide ha entrado con su código. */
export async function openDelivery(slug: string): Promise<Delivery | null> {
  const delivery = await fetchDeliveryBySlug(slug)
  if (!delivery || deliveryState(delivery) !== "open" || !(await hasAccess(delivery))) return null
  return delivery
}
