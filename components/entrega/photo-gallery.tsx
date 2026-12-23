"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react"

import { api } from "@/lib/admin-api"
import { getWhatsAppLink } from "@/lib/config"
import { cta } from "@/lib/cta"
import { PAGE_SIZE, type GalleryPhoto } from "@/lib/deliveries"

const round =
  "flex size-12 items-center justify-center rounded-full border border-accent/50 bg-lino text-primary transition-colors duration-300 hover:border-accent hover:bg-accent/15 disabled:opacity-40"

function Viewer({ slug, title, photos, total, index, onIndex, onClose }: {
  slug: string
  title: string
  photos: GalleryPhoto[]
  total: number
  index: number | null
  onIndex: (index: number) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const startX = useRef<number | null>(null)
  const isOpen = index !== null
  const photo = index === null ? null : photos[index]

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = overflow
    }
  }, [isOpen])

  const go = useCallback(
    (delta: number) => {
      if (index === null) return
      const next = index + delta
      if (next >= 0 && next < photos.length) onIndex(next)
    },
    [index, photos.length, onIndex],
  )

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") go(1)
      if (event.key === "ArrowLeft") go(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [isOpen, go])

  // La siguiente ya está descargada cuando se pide.
  const next = index === null ? undefined : photos[index + 1]?.web
  useEffect(() => {
    if (next) new Image().src = next
  }, [next])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onPointerDown={(event) => (startX.current = event.isPrimary ? event.clientX : null)}
      onPointerUp={(event) => {
        if (startX.current === null || event.pointerType === "mouse") return
        const dx = event.clientX - startX.current
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        startX.current = null
      }}
      aria-label={`Fotos de ${title}`}
      className="lightbox-v2 m-0 h-[100dvh] max-h-none w-screen max-w-none touch-pan-y touch-pinch-zoom bg-lino p-0 text-primary"
    >
      {photo && index !== null && (
        <div className="grid h-full grid-rows-[auto_1fr_auto]">
          <div className="flex items-center justify-between px-4 py-3 sm:px-8">
            <p aria-live="polite" className="tabular text-muted-foreground">{index + 1} de {total}</p>
            <button type="button" onClick={onClose} autoFocus aria-label="Cerrar" className={round}>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="relative min-h-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- imagen privada, ya reducida y con URL que caduca */}
            <img
              key={photo.id} src={photo.web} alt={`Foto ${index + 1}`} width={photo.width} height={photo.height}
              style={{ backgroundImage: `url("${photo.thumb}")` }}
              className="absolute inset-0 size-full bg-contain bg-center bg-no-repeat object-contain"
            />
          </div>
          <div className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
            <div className="flex items-center justify-between gap-3 sm:justify-center sm:gap-6">
              <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Foto anterior" className={round}>
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <a href={`/api/entrega/${slug}/descargar/${photo.id}`} className={cta({ size: "sm" })}>
                <Download className="size-4" aria-hidden="true" />
                Descargar original
              </a>
              <button type="button" onClick={() => go(1)} disabled={index === photos.length - 1} aria-label="Foto siguiente" className={round}>
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              <span className="hidden pointer-coarse:inline">Para guardarla en tu galería, mantén pulsada la foto. </span>
              <a
                href={getWhatsAppLink(`Hola Fran, me gustaría que retiraras la foto ${photo.name} de la entrega de ${title}.`)}
                target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                Pedir que se retire esta foto
              </a>
            </p>
          </div>
        </div>
      )}
    </dialog>
  )
}

export function PhotoGallery({ slug, title, first, total }: { slug: string; title: string; first: GalleryPhoto[]; total: number }) {
  const [photos, setPhotos] = useState(first)
  const [done, setDone] = useState(first.length < PAGE_SIZE)
  const [error, setError] = useState("")
  const [index, setIndex] = useState<number | null>(null)
  const loading = useRef(false)
  const sentinel = useRef<HTMLDivElement>(null)

  const more = useCallback(async () => {
    if (loading.current || done) return
    loading.current = true
    setError("")
    try {
      const page = await api<{ photos: GalleryPhoto[] }>(`/api/entrega/${slug}/fotos?desde=${photos.length}`)
      setPhotos((current) => [...current, ...page.photos.filter(({ id }) => !current.some((photo) => photo.id === id))])
      if (page.photos.length < PAGE_SIZE) setDone(true)
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      loading.current = false
    }
  }, [slug, photos.length, done])

  useEffect(() => {
    const target = sentinel.current
    if (!target || done || error) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && void more(), { rootMargin: "1200px" })
    observer.observe(target)
    return () => observer.disconnect()
  }, [more, done, error])

  // En el visor se piden más antes de llegar a la última cargada.
  useEffect(() => {
    if (index !== null && index > photos.length - 8) void more()
  }, [index, photos.length, more])

  return (
    <section aria-labelledby="fotos" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <h2 id="fotos" className="font-serif text-h2 leading-heading text-primary">Foto a foto</h2>
      {/* Filas justificadas: cada foto crece según su proporción, sin recortes ni saltos al cargar. */}
      <ul className="mt-8 flex flex-wrap gap-2 [--fila:9rem] after:grow-[999] after:content-[''] sm:gap-3 sm:[--fila:15rem]">
        {photos.map((photo, position) => {
          const ratio = photo.width / photo.height
          return (
            <li key={photo.id} style={{ flexGrow: ratio, flexBasis: `calc(${ratio} * var(--fila))` }}>
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-label={`Ver la foto ${position + 1} de ${total}`}
                style={{ aspectRatio: ratio }}
                className="group block w-full overflow-hidden rounded-lg bg-lino outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- miniatura privada y ya reducida */}
                <img
                  src={photo.thumb} alt="" loading="lazy" decoding="async"
                  className="size-full object-cover transition-transform duration-700 ease-suave group-hover:scale-[1.03]"
                />
              </button>
            </li>
          )
        })}
      </ul>
      <div ref={sentinel} />
      {error && (
        <p role="alert" className="mt-8 text-red-700">
          {error}{" "}
          <button type="button" onClick={() => void more()} className="min-h-11 font-medium underline underline-offset-4">Reintentar</button>
        </p>
      )}
      <Viewer slug={slug} title={title} photos={photos} total={total} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
    </section>
  )
}
