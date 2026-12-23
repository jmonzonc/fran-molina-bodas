"use client"

import { useCallback, useEffect, useState } from "react"

import { AdminNav } from "@/components/admin/admin-nav"
import { EventList } from "@/components/admin/event-list"
import { LoginForm } from "@/components/admin/login-form"
import { PhotoUploader } from "@/components/admin/photo-uploader"
import { api } from "@/lib/admin-api"
import type { AdminEvent } from "@/lib/events"

export default function AdminPage() {
  const [session, setSession] = useState<"checking" | "out" | "in">("checking")
  const [events, setEvents] = useState<AdminEvent[] | null>(null)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    api<{ ok: boolean }>("/api/auth")
      .then(({ ok }) => setSession(ok ? "in" : "out"))
      .catch(() => setSession("out"))
  }, [])

  const load = useCallback(() => {
    setLoadError("")
    return api<{ events: AdminEvent[] }>("/api/admin/events")
      .then((data) => setEvents(data.events))
      .catch((error: Error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    if (session === "in") void load()
  }, [session, load])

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
        <AdminNav current="portfolio" />
        <PhotoUploader events={events ?? []} onPublished={load} />
        <EventList events={events} error={loadError} onReload={load} />
      </div>
    </main>
  )
}
