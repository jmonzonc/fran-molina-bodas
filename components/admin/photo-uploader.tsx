"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { ImagePlus, Loader2, X } from "lucide-react"

import { EMPTY_EVENT } from "@/components/admin/event-fields"
import { EventPicker } from "@/components/admin/event-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { postJson } from "@/lib/admin-api"
import { MAX_VISIBLE, spread, type AdminEvent } from "@/lib/events"
import { findFraming } from "@/lib/find-framing"
import { preparePhoto } from "@/lib/prepare-photo"

/** Por debajo, la foto ampliada a pantalla completa se ve borrosa. */
const SHARP_SIDE = 2000

interface Draft {
  key: string
  file: File
  preview: string
  caption: string
  longestSide?: number
  error?: string
}

async function uploadPhoto(file: File) {
  const photo = await preparePhoto(file)
  const { path, signedUrl } = await postJson<{ path: string; signedUrl: string }>("/api/admin/photos/upload-url", {})
  const body = new FormData()
  body.append("cacheControl", "31536000")
  body.append("", photo)
  const response = await fetch(signedUrl, { method: "PUT", headers: { "x-upsert": "false" }, body }).catch(() => null)
  if (!response?.ok) throw new Error("La foto no se ha podido subir. Inténtalo de nuevo.")
  // Si falla, el panel lo vuelve a intentar al abrirse.
  const framing = await findFraming(photo).catch(() => null)
  return { path, framing }
}

export function PhotoUploader({
  events,
  onPublished,
}: {
  events: AdminEvent[]
  onPublished: () => Promise<void>
}) {
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [eventId, setEventId] = useState("")
  const [newEvent, setNewEvent] = useState(EMPTY_EVENT)
  const [consent, setConsent] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [result, setResult] = useState<{ published: number; hidden: number; failed: number; untranslated: boolean } | null>(null)
  const previews = useRef(new Set<string>())
  const publishing = progress !== null
  const alreadyShown =
    events.find(({ id }) => id === eventId)?.photos.filter((photo) => photo.visible).length ?? 0
  const slots = MAX_VISIBLE - alreadyShown

  useEffect(() => {
    const urls = previews.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  useEffect(() => {
    if (!publishing) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [publishing])

  const addFiles = (files: File[]) => {
    const added = files
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => {
        const preview = URL.createObjectURL(file)
        previews.current.add(preview)
        return { key: crypto.randomUUID(), file, preview, caption: "" }
      })
    setResult(null)
    setDrafts((current) => [...current, ...added])
  }

  const discard = (draft: Draft) => {
    URL.revokeObjectURL(draft.preview)
    previews.current.delete(draft.preview)
    setDrafts((current) => current.filter(({ key }) => key !== draft.key))
  }

  const update = (key: string, change: Partial<Draft>) =>
    setDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, ...change } : draft)))

  const publish = async (event: FormEvent) => {
    event.preventDefault()
    if (!drafts.length || publishing) return
    setResult(null)
    // La galería ordena por fecha: de la última a la primera, para que quede el orden elegido.
    const shown = spread(drafts.length, slots)
    const queue = drafts.map((draft, position) => ({ draft, visible: shown.has(position) })).reverse()
    let target = eventId
    let published = 0
    let hidden = 0
    let untranslated = false
    for (const [index, { draft, visible }] of queue.entries()) {
      setProgress({ done: index, total: queue.length })
      update(draft.key, { error: undefined })
      try {
        const { path, framing } = await uploadPhoto(draft.file)
        // El evento se crea con la primera foto ya subida: así no quedan eventos vacíos.
        if (!target) {
          const created = await postJson<{ id: string; translated: boolean }>("/api/admin/events", newEvent)
          target = created.id
          untranslated ||= !created.translated
        }
        const { translated } = await postJson<{ translated: boolean }>("/api/admin/photos", {
          path, framing, event_id: target, caption: draft.caption, visible, consent,
        })
        untranslated ||= !translated
        discard(draft)
        if (!visible) hidden++
        published++
      } catch (error) {
        update(draft.key, { error: (error as Error).message })
      }
    }
    if (published) await onPublished()
    // Si alguna ha fallado, el reintento va al mismo evento.
    const failed = queue.length - published
    setEventId(published && failed ? target : published ? "" : eventId)
    setProgress(null)
    setResult({ published, hidden, failed, untranslated })
    if (!failed) {
      setConsent(false)
      setNewEvent(EMPTY_EVENT)
    }
  }

  return (
    <section aria-labelledby="subir">
      <h1 id="subir" className="font-serif text-3xl text-primary">Publicar fotos</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Sube cada boda o sesión por separado. Tendrá su propia página en el portfolio, con {MAX_VISIBLE} fotos como máximo.
      </p>

      <form onSubmit={publish} className="mt-8 space-y-8">
        <fieldset disabled={publishing} className="space-y-8">
          <legend className="sr-only">Datos de las fotos</legend>

          <label
            className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/25 bg-card px-6 py-10 text-center transition-colors focus-within:border-primary hover:border-primary/60"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              if (!publishing) addFiles(Array.from(event.dataTransfer.files))
            }}
          >
            <ImagePlus className="size-7 text-accent-ink" aria-hidden="true" />
            <span className="font-medium text-primary">Elegir fotos</span>
            <span className="text-sm text-muted-foreground">
              JPG, PNG o WebP, mejor el original de la cámara. Todas del mismo evento.
            </span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                addFiles(Array.from(event.target.files ?? []))
                event.target.value = ""
              }}
            />
          </label>

          {drafts.length > 0 && (
            <ul className="space-y-3">
              {drafts.map((draft, index) => (
                <li key={draft.key} className="flex items-start gap-4 rounded-2xl border bg-card p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:) */}
                  <img
                    src={draft.preview}
                    alt=""
                    className="size-20 shrink-0 rounded-xl object-cover"
                    onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
                      update(draft.key, { longestSide: Math.max(naturalWidth, naturalHeight) })
                    }
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <label htmlFor={`caption-${draft.key}`} className="block text-sm font-medium">
                      Qué se ve en la foto {index + 1} <span className="font-normal text-muted-foreground">(opcional)</span>
                    </label>
                    <Input
                      id={`caption-${draft.key}`}
                      className="h-11"
                      maxLength={140}
                      placeholder="Los novios bailando al atardecer"
                      value={draft.caption}
                      onChange={(event) => update(draft.key, { caption: event.target.value })}
                    />
                    {draft.longestSide !== undefined && draft.longestSide < SHARP_SIDE && (
                      <p className="text-sm text-amber-800">
                        Mide {draft.longestSide} px y se verá borrosa al ampliarla. Mejor el original de la cámara, de {SHARP_SIDE} px o más.
                      </p>
                    )}
                    {draft.error && <p className="text-sm text-red-700">{draft.error}</p>}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-11 p-0"
                    onClick={() => discard(draft)}
                    aria-label={`Descartar la foto ${index + 1}`}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <EventPicker
            id="subir-evento"
            events={events}
            eventId={eventId}
            onEventId={setEventId}
            draft={newEvent}
            onDraft={setNewEvent}
          />

          {drafts.length > slots && (
            <p className="text-sm text-amber-800">
              {slots > 0
                ? `Se subirán las ${drafts.length}, pero en la web saldrán ${slots}, repartidas por todo el evento. `
                : `Este evento ya enseña ${MAX_VISIBLE} fotos: las nuevas se guardarán ocultas. `}
              Después puedes elegir cuáles se ven.
            </p>
          )}

          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox" required checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-primary"
            />
            Tengo permiso de las personas que aparecen para publicar estas fotos en la web.
          </label>
        </fieldset>

        <div className="space-y-3">
          <Button type="submit" className="h-12 w-full sm:w-auto sm:px-10" disabled={!drafts.length || publishing}>
            {progress ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Publicando {progress.done + 1} de {progress.total}…
              </>
            ) : drafts.length > 1 ? `Publicar ${drafts.length} fotos` : "Publicar foto"}
          </Button>
          <div role="status" className="text-sm">
            {progress && <p className="text-muted-foreground">No cierres esta página hasta que termine.</p>}
            {result && result.published > 0 && (
              <p className="text-green-800">
                {result.published === 1 ? "1 foto subida." : `${result.published} fotos subidas.`}{" "}
                {result.hidden > 0 && `${result.hidden} ${result.hidden === 1 ? "está oculta" : "están ocultas"}: elige abajo cuáles se ven. `}
                <a href="/portfolio" target="_blank" className="font-medium underline underline-offset-4">Ver el portfolio</a>
              </p>
            )}
            {result?.untranslated && (
              <p className="text-amber-800">
                El traductor automático no ha respondido. Abre el evento y escribe el catalán y el inglés, o vuelve a guardar más tarde.
              </p>
            )}
            {result && result.failed > 0 && (
              <p className="text-red-700">
                {result.failed === 1
                  ? "1 foto no se ha publicado. Sigue en la lista con el motivo."
                  : `${result.failed} fotos no se han publicado. Siguen en la lista con el motivo.`}
              </p>
            )}
          </div>
        </div>
      </form>
    </section>
  )
}
