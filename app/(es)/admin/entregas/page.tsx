"use client"

import { useEffect, useState } from "react"

import { AdminNav } from "@/components/admin/admin-nav"
import { DeliveryBoard } from "@/components/admin/deliveries/delivery-board"
import { LoginForm } from "@/components/admin/login-form"
import { api } from "@/lib/admin-api"

export default function DeliveriesPage() {
  const [session, setSession] = useState<"checking" | "out" | "in">("checking")

  useEffect(() => {
    api<{ ok: boolean }>("/api/auth")
      .then(({ ok }) => setSession(ok ? "in" : "out"))
      .catch(() => setSession("out"))
  }, [])

  if (session === "checking") {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center bg-background">
        <p role="status" className="text-muted-foreground">Cargando…</p>
      </main>
    )
  }
  if (session === "out") return <LoginForm onSuccess={() => setSession("in")} />

  return (
    <main className="min-h-[100dvh] bg-background px-4 pb-32 pt-28 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-14">
        <AdminNav current="entregas" />
        <DeliveryBoard />
      </div>
    </main>
  )
}
