import { NextResponse } from "next/server"

import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, createSession, isAdminRequest, passwordMatches } from "@/lib/admin-session"

export async function GET() {
  return NextResponse.json({ ok: await isAdminRequest() }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  const body: { password?: unknown } | null = await request.json().catch(() => null)

  if (!passwordMatches(body?.password)) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(ADMIN_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: ADMIN_SESSION_SECONDS,
  })
  return response
}
