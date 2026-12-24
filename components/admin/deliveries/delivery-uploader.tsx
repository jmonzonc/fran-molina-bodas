"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { api } from "@/lib/admin-api"
import {
  MAX_TOTAL_BYTES,
  formatBytes,
  plural,
  type AdminFile,
  type DeliverySummary,
} from "@/lib/deliveries"
import { isPhoto, isQuickPhoto, isVideo, planZips, uploadFile, uploadPhotos, uploadZip } from "@/lib/upload-delivery"

/** Lo que añade cada foto además del original: copia ligera, y otra vez dentro del ZIP. */
const EXTRA_PER_PHOTO = 0.8 * 1024 ** 2

interface Job {
  phase: "Subiendo" | "Preparando el ZIP"
  done: number
  total: number
  startedAt: number
}

function remaining({ done, total, startedAt }: Job): string {
  const elapsed = Date.now() - startedAt
  if (elapsed < 8_000 || done === 0) return ""
  const minutes = Math.ceil((elapsed / done) * (total - done) / 60_000)
  return minutes > 90 ? `, quedan unas ${Math.round(minutes / 60)} h` : `, quedan unos ${minutes} min`
}

export function DeliveryUploader({
  delivery,
  free,
  loadFiles,
  onUploading,
  onChanged,
}: {
  delivery: DeliverySummary
  /** Bytes libres entre todas las entregas. */
  free: number
  loadFiles: () => Promise<AdminFile[]>
  onUploading: (active: boolean) => void
  onChanged: () => Promise<void>
}) {
  const [job, setJob] = useState<Job | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState("")
  const controller = useRef<AbortController | null>(null)
  const busy = job !== null

  useEffect(() => () => controller.current?.abort(), [])

  useEffect(() => {
    if (!busy) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    // Que el ordenador no se duerma a mitad de la subida; donde no exista, sigue igual.
    const lock = navigator.wakeLock?.request("screen").catch(() => null)
    return () => {
      window.removeEventListener("beforeunload", warn)
      void lock?.then((sentinel) => sentinel?.release())
    }
  }, [busy])

  const begin = (phase: Job["phase"], total: number) => setJob({ phase, total, done: 0, startedAt: Date.now() })
  const advance = (bytes: number) => setJob((current) => current && { ...current, done: Math.min(current.total, current.done + bytes) })

  const buildZips = async (signal: AbortSignal) => {
    const files = await loadFiles()
    // Restos de un ZIP que se cortó: no se pueden continuar.
    for (const { id } of files.filter(({ kind, ready }) => kind === "zip" && !ready)) {
      await api(`/api/admin/deliveries/files?id=${id}`, { method: "DELETE" })
    }
    const used = new Set(files.filter(({ kind, ready }) => kind === "zip" && ready).map(({ name }) => name))
    const plans = planZips(files).map((photos) => {
      let n = 1
      const nameOf = () => `${delivery.title} - fotos ${n}.zip`
      while (used.has(nameOf())) n++
      used.add(nameOf())
      return { photos, name: nameOf() }
    })
    if (!plans.length) return
    const bytes = plans.reduce((sum, { photos }) => sum + photos.reduce((s, photo) => s + (photo.web_size ?? 0), 0), 0)
    begin("Preparando el ZIP", bytes)
    for (const { name, photos } of plans) {
      await uploadZip(delivery.id, name, photos, { signal, onBytes: advance })
    }
  }

  const run = async (chosen: File[]) => {
    if (busy) return
    const abort = new AbortController()
    controller.current = abort
    const problems: string[] = []
    const files = chosen.filter((file) => {
      if (!isPhoto(file) && !isVideo(file)) problems.push(`${file.name}: solo se admiten JPG, PNG, WebP y vídeo.`)
      else if (file.size > MAX_TOTAL_BYTES) problems.push(`${file.name}: pasa de ${formatBytes(MAX_TOTAL_BYTES)}.`)
      else return file.size > 0
      return false
    })
    setErrors(problems)
    setNotice("")
    begin(files.length ? "Subiendo" : "Preparando el ZIP", files.reduce((sum, { size }) => sum + size, 0) || 1)
    onUploading(true)
    let uploaded = 0
    try {
      // Mejor avisar antes de empezar que quedarse sin sitio a mitad de la subida.
      const stored = new Set((files.length ? await loadFiles() : []).map(({ name, size }) => `${size}/${name}`))
      const needed = files
        .filter(({ name, size }) => !stored.has(`${size}/${name}`))
        .reduce((sum, file) => sum + file.size + (isPhoto(file) ? EXTRA_PER_PHOTO : 0), 0)
      if (needed > free) {
        throw new Error(
          `No cabe: hacen falta unos ${formatBytes(needed)} y quedan ${formatBytes(Math.max(free, 0))}. Exporta el vídeo o las fotos con menos peso, o borra una entrega anterior.`,
        )
      }
      const options = { signal: abort.signal, onBytes: advance }
      const onError = (file: File, error: Error) => {
        problems.push(`${file.name}: ${error.message}`)
        setErrors([...problems])
      }
      await uploadPhotos(delivery.id, files.filter(isQuickPhoto), { ...options, onDone: () => void uploaded++, onError })
      for (const file of files.filter((file) => !isQuickPhoto(file))) {
        try {
          await uploadFile(delivery.id, file, options)
          uploaded++
        } catch (error) {
          abort.signal.throwIfAborted()
          onError(file, error as Error)
        }
      }
      await buildZips(abort.signal)
      if (uploaded) setNotice(`${plural(uploaded, "archivo subido", "archivos subidos")}.`)
      else if (!files.length && !chosen.length) setNotice("ZIP preparado.")
    } catch (error) {
      if (abort.signal.aborted) setNotice("Subida detenida. Vuelve a elegir los mismos archivos y seguirá por donde iba.")
      else setErrors([...problems, (error as Error).message])
    } finally {
      setJob(null)
      onUploading(false)
      await onChanged().catch((error: Error) => setErrors([...problems, error.message]))
    }
  }

  return (
    <div className="space-y-4">
      {job ? (
        <div className="rounded-2xl border bg-background p-5">
          <p className="flex items-center gap-2 font-medium text-primary">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            {job.phase}
          </p>
          <Progress value={(job.done / job.total) * 100} aria-label={job.phase} className="mt-4" />
          <p className="tabular mt-2 text-sm text-muted-foreground">
            {formatBytes(job.done)} de {formatBytes(job.total)}{remaining(job)}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">No cierres esta página ni dejes que el ordenador se suspenda.</p>
            <Button type="button" variant="outline" className="h-11" onClick={() => controller.current?.abort()}>Detener</Button>
          </div>
        </div>
      ) : (
        <label
          className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/25 bg-background px-6 py-10 text-center transition-colors focus-within:border-primary hover:border-primary/60"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            const dropped = Array.from(event.dataTransfer.files)
            if (dropped.length) void run(dropped)
          }}
        >
          <Upload className="size-7 text-accent-ink" aria-hidden="true" />
          <span className="font-medium text-primary">Elegir fotos y vídeos</span>
          <span className="text-sm text-muted-foreground">
            Fotos en JPG y vídeos en MP4, en su calidad final. {free > 0 ? `Quedan ${formatBytes(free)} de ${formatBytes(MAX_TOTAL_BYTES)} libres.` : "No queda sitio: borra una entrega anterior."}
          </span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,video/*"
            className="sr-only"
            onChange={(event) => {
              const chosen = Array.from(event.target.files ?? [])
              event.target.value = ""
              if (chosen.length) void run(chosen)
            }}
          />
        </label>
      )}

      {!busy && delivery.unzipped > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/50 p-4">
          <p className="min-w-0 flex-1 basis-56 text-sm">
            {plural(delivery.unzipped, "foto no está", "fotos no están")} en el ZIP de descarga. Hace falta prepararlo para publicar.
          </p>
          <Button type="button" className="h-11" onClick={() => void run([])}>Preparar ZIP</Button>
        </div>
      )}
      {!busy && delivery.unfinished > 0 && (
        <p className="text-sm text-amber-800">
          {plural(delivery.unfinished, "archivo se quedó", "archivos se quedaron")} a medias. Vuelve a elegirlo
          {delivery.unfinished === 1 ? "" : "s"} y la subida seguirá por donde iba.
        </p>
      )}
      <div role="status">{notice && <p className="text-sm text-green-800">{notice}</p>}</div>
      {errors.length > 0 && (
        <ul role="alert" className="max-h-48 space-y-1 overflow-y-auto text-sm text-red-700">
          {errors.map((error, index) => <li key={index} className="break-words">{error}</li>)}
        </ul>
      )}
    </div>
  )
}
