import { createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

/**
 * Sesión del panel /admin: cookie HttpOnly "<caducidad>.<HMAC>" firmada con
 * ADMIN_PASSWORD. Cambiar la contraseña invalida las sesiones abiertas.
 */
export const ADMIN_COOKIE = "admin_session"
export const ADMIN_SESSION_SECONDS = 60 * 60 * 8

const sign = (value: string, secret: string) => createHmac("sha256", secret).update(value).digest("hex")

function safeEqual(a: string, b: string): boolean {
  const x = createHmac("sha256", "cmp").update(a).digest()
  const y = createHmac("sha256", "cmp").update(b).digest()
  return timingSafeEqual(x, y)
}

export function passwordMatches(input: unknown): boolean {
  const secret = process.env.ADMIN_PASSWORD
  return Boolean(secret) && typeof input === "string" && safeEqual(input, secret as string)
}

export function createSession(): string {
  const secret = process.env.ADMIN_PASSWORD
  if (!secret) throw new Error("ADMIN_PASSWORD no configurada")
  const expires = String(Date.now() + ADMIN_SESSION_SECONDS * 1000)
  return `${expires}.${sign(expires, secret)}`
}

export function isValidSession(token: string | undefined): boolean {
  const secret = process.env.ADMIN_PASSWORD
  if (!secret || !token) return false
  const [expires, signature] = token.split(".")
  if (!expires || !signature || !(Number(expires) > Date.now())) return false
  return safeEqual(signature, sign(expires, secret))
}

export async function isAdminRequest(): Promise<boolean> {
  return isValidSession((await cookies()).get(ADMIN_COOKIE)?.value)
}
