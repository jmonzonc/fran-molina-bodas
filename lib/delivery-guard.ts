import { NextResponse } from "next/server"

import { fail, guard } from "@/lib/admin-guard"
import { isR2Configured } from "@/lib/r2"

/** Como guard(), y además exige que el almacenamiento de entregas esté configurado. */
export async function deliveryGuard() {
  const denied = await guard()
  if (denied) return denied
  if (!isR2Configured()) {
    return fail("Falta conectar Cloudflare R2: R2_ENDPOINT, R2_ACCESS_KEY_ID y R2_SECRET_ACCESS_KEY en Vercel", 503)
  }
  return null
}

export const privateJson = (body: object, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } })
