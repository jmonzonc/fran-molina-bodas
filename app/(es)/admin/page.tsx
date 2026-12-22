"use client"

import { useCallback, useEffect, useState } from "react"

import { LoginForm } from "@/components/admin/login-form"
import { PhotoUploader } from "@/components/admin/photo-uploader"
import { PublishedPhotos, type AdminPhoto } from "@/components/admin/published-photos"
import { api } from "@/lib/admin-api"

export default function AdminPage() {
  const [session, setSession] = useState<"checking" | "out" | "in">("checking")
  const [photos, setPhotos] = useState<AdminPhoto[] | null>(null)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    api<{ ok: boolean }>("/api/auth")
      .then(({ ok }) => setSession(ok ? "in" : "out"))
      .catch(() => setSession("out"))
  }, [])

  const load = useCallback(() => {
    setLoadError("")
    api<{ photos: AdminPhoto[] }>("/api/admin/photos")
      .then((data) => setPhotos(data.photos))
      .catch((error: Error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    if (session === "in") load()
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
      <div className="mx-auto max-w-3xl space-y-14">
        <PhotoUploader onPublished={(photo) => setPhotos((current) => [photo, ...(current ?? [])])} />
        <PublishedPhotos
          photos={photos}
          error={loadError}
          onRetry={load}
          onRemoved={(id) => setPhotos((current) => current?.filter((photo) => photo.id !== id) ?? null)}
        />
      </div>
    </main>
  )
}
