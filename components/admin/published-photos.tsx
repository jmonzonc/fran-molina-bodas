"use client"

import { useState } from "react"
import Image from "next/image"
import { Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/admin-api"
import type { PublishedPhoto } from "@/lib/published-photos"

export type AdminPhoto = PublishedPhoto & { url: string }

const place = (photo: AdminPhoto) => [photo.area, photo.venue].filter(Boolean).join(" — ")

export function PublishedPhotos({
  photos,
  error,
  onRetry,
  onRemoved,
}: {
  photos: AdminPhoto[] | null
  error: string
  onRetry: () => void
  onRemoved: (id: string) => void
}) {
  const [removing, setRemoving] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState("")

  const remove = async (id: string) => {
    setRemoving(id)
    setRemoveError("")
    try {
      await api(`/api/admin/photos?id=${id}`, { method: "DELETE" })
      onRemoved(id)
    } catch (failure) {
      setRemoveError((failure as Error).message)
    }
    setRemoving(null)
  }

  return (
    <section aria-labelledby="publicadas">
      <h2 id="publicadas" className="font-serif text-2xl text-primary">Publicadas desde aquí</h2>

      {error ? (
        <div role="alert" className="mt-4 space-y-3">
          <p className="text-red-700">{error}</p>
          <Button type="button" variant="outline" className="h-11" onClick={onRetry}>Reintentar</Button>
        </div>
      ) : photos === null ? (
        <p className="mt-4 text-muted-foreground">Cargando…</p>
      ) : photos.length === 0 ? (
        <p className="mt-4 text-muted-foreground">
          Todavía no hay ninguna. Las 12 fotos que ya tenía la galería no se gestionan desde este panel.
        </p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                <Image src={photo.url} alt={photo.caption ?? ""} fill sizes="256px" className="object-cover" />
              </div>
              <div className="mt-2 flex items-start justify-between gap-2">
                <div className="min-w-0 text-sm">
                  <p className="font-medium text-primary">{photo.category}</p>
                  <p className="break-words text-muted-foreground">{place(photo)}</p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      className="size-11 p-0"
                      disabled={removing !== null}
                      aria-label={`Quitar la foto de ${photo.category}, ${place(photo)}`}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Quitar esta foto de la web?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Se borra también el archivo. Para volver a publicarla tendrás que subirla de nuevo.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove(photo.id)}>Quitar foto</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      )}
      {removeError && <p role="alert" className="mt-4 text-sm text-red-700">{removeError}</p>}
    </section>
  )
}
