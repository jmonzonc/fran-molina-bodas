"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { ImagePlus, Loader2, X } from "lucide-react"

import type { AdminPhoto } from "@/components/admin/published-photos"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { postJson } from "@/lib/admin-api"
import type { Category } from "@/lib/portfolio-data"
import { preparePhoto } from "@/lib/prepare-photo"

const CATEGORIES: Category[] = ["Preboda", "Boda", "Postboda"]
/** Por debajo, la foto ampliada a pantalla completa se ve borrosa. */
const SHARP_SIDE = 2000
const AREAS = ["Tarragona", "Barcelona", "Girona", "Lleida"]

interface Draft {
  key: string
  file: File
  preview: string
  caption: string
  longestSide?: number
  error?: string
}

async function uploadPhoto(file: File): Promise<string> {
  const photo = await preparePhoto(file)
  const { path, signedUrl } = await postJson<{ path: string; signedUrl: string }>("/api/admin/photos/upload-url", {})
  const body = new FormData()
  body.append("cacheControl", "31536000")
  body.append("", photo)
  const response = await fetch(signedUrl, { method: "PUT", headers: { "x-upsert": "false" }, body }).catch(() => null)
  if (!response?.ok) throw new Error("La foto no se ha podido subir. Inténtalo de nuevo.")
  return path
}

export function PhotoUploader({ onPublished }: { onPublished: (photo: AdminPhoto) => void }) {
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [category, setCategory] = useState<Category>("Boda")
  const [area, setArea] = useState("")
  const [venue, setVenue] = useState("")
  const [consent, setConsent] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [result, setResult] = useState<{ published: number; failed: number } | null>(null)
  const previews = useRef(new Set<string>())
  const publishing = progress !== null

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
    const queue = [...drafts].reverse()
    let published = 0
    for (const [index, draft] of queue.entries()) {
      setProgress({ done: index, total: queue.length })
      update(draft.key, { error: undefined })
      try {
        const path = await uploadPhoto(draft.file)
        const { photo } = await postJson<{ photo: AdminPhoto }>("/api/admin/photos", {
          path, category, area, venue, caption: draft.caption, consent,
        })
        onPublished(photo)
        discard(draft)
        published++
      } catch (error) {
        update(draft.key, { error: (error as Error).message })
      }
    }
    setProgress(null)
    setResult({ published, failed: queue.length - published })
    if (published === queue.length) setConsent(false)
  }

  return (
    <section aria-labelledby="subir">
      <h1 id="subir" className="font-serif text-3xl text-primary">Publicar fotos</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Salen las primeras en la galería de la portada, en los tres idiomas.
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
              JPG, PNG o WebP, mejor el original de la cámara. Puedes elegir varias de la misma sesión.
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

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Tipo de sesión</legend>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((option) => (
                <label
                  key={option}
                  className="flex h-11 cursor-pointer items-center justify-center rounded-xl border bg-card text-sm font-medium transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
                >
                  <input
                    type="radio"
                    name="category"
                    value={option}
                    checked={category === option}
                    onChange={() => setCategory(option)}
                    className="sr-only"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="area" className="block text-sm font-medium">Provincia o ciudad</label>
              <Input
                id="area" list="areas" required minLength={2} maxLength={60} className="h-11"
                placeholder="Tarragona" value={area} onChange={(event) => setArea(event.target.value)}
              />
              <datalist id="areas">{AREAS.map((option) => <option key={option} value={option} />)}</datalist>
            </div>
            <div className="space-y-2">
              <label htmlFor="venue" className="block text-sm font-medium">
                Sitio <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <Input
                id="venue" maxLength={80} className="h-11" placeholder="Nombre de la masía, playa o iglesia"
                value={venue} onChange={(event) => setVenue(event.target.value)}
              />
            </div>
          </div>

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
                {result.published === 1 ? "1 foto publicada." : `${result.published} fotos publicadas.`}{" "}
                <a href="/#portfolio" target="_blank" className="font-medium underline underline-offset-4">Ver la galería</a>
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
