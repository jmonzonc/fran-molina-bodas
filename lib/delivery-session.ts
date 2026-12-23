import { createHmac, randomInt, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

import { cleanCode, type Delivery } from "@/lib/deliveries"
import { gallerySecret } from "@/lib/r2"

/**
 * Acceso de los invitados: una cookie por entrega, firmada con su código.
 * Cambiar el código cierra las sesiones abiertas.
 */
export const deliveryCookie = (delivery: Delivery) => `entrega_${delivery.id.slice(0, 8)}`

export const deliveryToken = (delivery: Delivery) =>
  createHmac("sha256", gallerySecret()).update(`${delivery.id}.${delivery.code}`).digest("hex")

function safeEqual(a: string, b: string): boolean {
  const x = createHmac("sha256", "cmp").update(a).digest()
  const y = createHmac("sha256", "cmp").update(b).digest()
  return timingSafeEqual(x, y)
}

export const codeMatches = (delivery: Delivery, input: string) => safeEqual(cleanCode(input), delivery.code)

export async function hasAccess(delivery: Delivery): Promise<boolean> {
  const token = (await cookies()).get(deliveryCookie(delivery))?.value
  return Boolean(token) && safeEqual(token as string, deliveryToken(delivery))
}

/** Sin 0/O, 1/I/L ni vocales: se dicta bien y no forma palabras. */
const ALPHABET = "23456789BCDFGHJKMNPQRSTVWXYZ"
const random = (length: number) => Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")

export const newCode = () => random(8)

export function newSlug(title: string): string {
  const name = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50)
  return [name, random(8).toLowerCase()].filter(Boolean).join("-")
}
