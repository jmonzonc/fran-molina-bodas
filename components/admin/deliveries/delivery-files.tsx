"use client"

import { useState } from "react"
import { Film, MoreHorizontal, Star } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { api, sendJson } from "@/lib/admin-api"
import { formatBytes, type AdminFile, type DeliverySummary } from "@/lib/deliveries"

const STEP = 60

/** Todo lo subido, para elegir la portada o retirar una foto que alguien pida quitar. */
export function DeliveryFiles({
  delivery,
  files,
  disabled,
  onChanged,
}: {
  delivery: DeliverySummary
  files: AdminFile[]
  disabled: boolean
  onChanged: () => Promise<void>
}) {
  const [query, setQuery] = useState("")
  const [limit, setLimit] = useState(STEP)
  const [toDelete, setToDelete] = useState<AdminFile | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const videos = files.filter(({ kind, ready }) => kind === "video" && ready)
  const needle = query.trim().toLowerCase()
  const photos = files.filter(({ kind, ready, name }) => kind === "photo" && ready && name.toLowerCase().includes(needle))
  const coverId = delivery.cover_id ?? files.find(({ kind, ready }) => kind === "photo" && ready)?.id

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setError("")
    try {
      await action()
      await onChanged()
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {videos.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {videos.map((video) => (
            <li key={video.id} className="flex items-center gap-3 py-1 pl-4 pr-1 text-sm">
              <Film className="size-4 shrink-0 text-accent-ink" aria-hidden="true" />
              <span className="min-w-0 flex-1 break-words">{video.name} <span className="text-muted-foreground">{formatBytes(video.size)}</span></span>
              <Button type="button" variant="ghost" className="h-11 text-red-700" disabled={disabled || busy} onClick={() => setToDelete(video)}>Borrar</Button>
            </li>
          ))}
        </ul>
      )}

      {(photos.length > 0 || needle) && (
        <Input
          type="search" aria-label="Buscar una foto por su nombre" placeholder="Buscar por nombre de archivo" className="h-11 max-w-sm"
          value={query} onChange={(event) => { setQuery(event.target.value); setLimit(STEP) }}
        />
      )}
      {needle && photos.length === 0 && <p className="text-sm text-muted-foreground">Ninguna foto se llama así.</p>}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
        {photos.slice(0, limit).map((photo) => (
          <li key={photo.id} className="min-w-0">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element -- miniatura privada y ya reducida */}
              <img src={photo.thumb ?? undefined} alt="" loading="lazy" className="size-full object-cover" />
              {photo.id === coverId && (
                <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-xs font-medium text-primary">
                  <Star className="size-3 fill-current" aria-hidden="true" />
                  Portada
                </span>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    disabled={disabled || busy}
                    aria-label={`Opciones de ${photo.name}`}
                    className="absolute right-0 top-0 flex size-11 items-start justify-end p-1.5 outline-none [&>span]:focus-visible:ring-[3px] [&>span]:focus-visible:ring-ring"
                  >
                    <span className="flex size-7 items-center justify-center rounded-md bg-white/90 text-foreground">
                      <MoreHorizontal className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="min-h-11" asChild>
                    <a href={`/api/admin/deliveries/files/source?id=${photo.id}&variant=web&open=1`} target="_blank" rel="noopener noreferrer">Ver en grande</a>
                  </DropdownMenuItem>
                  {photo.id !== coverId && (
                    <DropdownMenuItem
                      className="min-h-11"
                      onSelect={() => void run(() => sendJson("PATCH", "/api/admin/deliveries", { id: delivery.id, cover_id: photo.id }))}
                    >
                      Usar como portada
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem className="min-h-11 text-red-700" onSelect={() => setToDelete(photo)}>Borrar foto</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <p className="mt-1 truncate text-xs text-muted-foreground" title={photo.name}>{photo.name}</p>
          </li>
        ))}
      </ul>
      {photos.length > limit && (
        <Button type="button" variant="outline" className="h-11" onClick={() => setLimit(limit + STEP * 2)}>
          Ver más ({photos.length - limit})
        </Button>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <AlertDialog open={toDelete !== null} onOpenChange={(isOpen) => !isOpen && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Borrar {toDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete?.kind === "photo"
                ? "Desaparece de la galería y se retiran los ZIP que la contienen. Después tendrás que volver a prepararlos."
                : "Desaparece de la entrega y no se puede recuperar desde aquí."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => void run(() => api(`/api/admin/deliveries/files?id=${toDelete?.id}`, { method: "DELETE" }))}>
              Borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
