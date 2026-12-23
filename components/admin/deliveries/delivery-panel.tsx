"use client"

import { useCallback, useEffect, useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

import { DeliveryFiles } from "@/components/admin/deliveries/delivery-files"
import { DeliveryPublish } from "@/components/admin/deliveries/delivery-publish"
import { DeliveryShare } from "@/components/admin/deliveries/delivery-share"
import { DeliveryUploader } from "@/components/admin/deliveries/delivery-uploader"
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
import {
  deliveryState,
  formatBytes,
  formatDay,
  formatTime,
  plural,
  type AdminFile,
  type DeliverySummary,
} from "@/lib/deliveries"

function status(delivery: DeliverySummary): string {
  switch (deliveryState(delivery)) {
    case "draft":
      return "Sin publicar"
    case "scheduled":
      return `Se abre el ${formatDay(delivery.published_at as string)} a las ${formatTime(delivery.published_at as string)}`
    case "open":
      return `Abierta hasta el ${formatDay(delivery.expires_at as string)}`
    case "closed":
      return delivery.purged_at ? "Cerrada, archivos borrados" : "Cerrada, los archivos se borran esta noche"
  }
}

function contents({ photos, videos, bytes }: DeliverySummary): string {
  if (photos + videos === 0) return "Sin archivos"
  return [photos && plural(photos, "foto", "fotos"), videos && plural(videos, "vídeo", "vídeos"), formatBytes(bytes)]
    .filter(Boolean)
    .join(" · ")
}

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t px-4 py-6 sm:px-6">
      <h4 className="font-serif text-xl text-primary">{title}</h4>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function DeliveryPanel({
  delivery,
  free,
  open,
  locked,
  onOpen,
  onUploading,
  onChanged,
}: {
  delivery: DeliverySummary
  free: number
  open: boolean
  locked: boolean
  onOpen: (open: boolean) => void
  onUploading: (active: boolean) => void
  /** Vuelve a leer las entregas del servidor. */
  onChanged: () => Promise<void>
}) {
  const [files, setFiles] = useState<AdminFile[] | null>(null)
  const [error, setError] = useState("")
  const state = deliveryState(delivery)
  const closed = state === "closed"
  const panelId = `entrega-${delivery.id}`

  const loadFiles = useCallback(async () => {
    const { files } = await api<{ files: AdminFile[] }>(`/api/admin/deliveries/files?delivery=${delivery.id}`)
    setFiles(files)
    return files
  }, [delivery.id])

  useEffect(() => {
    if (open && !closed) loadFiles().catch((cause: Error) => setError(cause.message))
  }, [open, closed, loadFiles])

  const refresh = async () => {
    await Promise.all([loadFiles(), onChanged()])
  }

  const remove = async () => {
    setError("")
    try {
      await api(`/api/admin/deliveries?id=${delivery.id}`, { method: "DELETE" })
      await onChanged()
    } catch (cause) {
      setError((cause as Error).message)
    }
  }

  return (
    <li className="rounded-2xl border bg-card">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          disabled={locked}
          onClick={() => onOpen(!open)}
          className="flex w-full items-center gap-4 rounded-2xl p-4 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:px-6"
        >
          <span className="min-w-0 flex-1">
            <span className="block break-words font-serif text-lg leading-snug text-primary">{delivery.title}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {closed ? status(delivery) : `${status(delivery)} · ${contents(delivery)}`}
            </span>
          </span>
          <ChevronDown className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>

      {open && (
        <div id={panelId}>
          {error && <p role="alert" className="border-t px-4 py-4 text-sm text-red-700 sm:px-6">{error}</p>}
          {!closed && (
            <>
              <Step title="Archivos">
                <DeliveryUploader delivery={delivery} free={free} loadFiles={loadFiles} onUploading={onUploading} onChanged={refresh} />
              </Step>
              <Step title={state === "draft" ? "Publicar" : "Fechas"}>
                <DeliveryPublish key={`${delivery.published_at}${delivery.expires_at}`} delivery={delivery} disabled={locked} onChanged={onChanged} />
              </Step>
              <Step title="Compartir">
                <DeliveryShare delivery={delivery} onChanged={onChanged} />
              </Step>
              {files && files.some(({ ready, kind }) => ready && kind !== "zip") && (
                <Step title="Revisar">
                  <DeliveryFiles delivery={delivery} files={files} disabled={locked} onChanged={refresh} />
                </Step>
              )}
            </>
          )}
          <div className="border-t px-4 py-4 sm:px-6">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="ghost" className="-ml-4 h-11 text-red-700" disabled={locked}>Borrar entrega</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Borrar la entrega de {delivery.title}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    El enlace deja de funcionar y se borran todos sus archivos. No se pueden recuperar desde aquí.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => void remove()}>Borrar entrega</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}
    </li>
  )
}
