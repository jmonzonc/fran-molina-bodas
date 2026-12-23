import { notFound } from "next/navigation"
import { Download, Film } from "lucide-react"

import { AccessForm } from "@/components/entrega/access-form"
import { DeliveryFooter, DeliveryHeader, DeliveryMessage } from "@/components/entrega/frame"
import { PhotoGallery } from "@/components/entrega/photo-gallery"
import {
  deliveryState,
  formatBytes,
  formatDay,
  formatEventDate,
  formatTime,
  plural,
  type DeliveryFile,
} from "@/lib/deliveries"
import { fetchDeliveryBySlug, fetchDownloads, fetchPhotos, fetchSummary } from "@/lib/deliveries-server"
import { hasAccess } from "@/lib/delivery-session"
import { cta } from "@/lib/cta"
import { isR2Configured, objectKey, presign } from "@/lib/r2"
import { isSupabaseConfigured } from "@/lib/supabase-admin"

export const dynamic = "force-dynamic"

const byPart = (a: DeliveryFile, b: DeliveryFile) => a.name.localeCompare(b.name, "es", { numeric: true })
const total = (files: DeliveryFile[]) => files.reduce((sum, { size }) => sum + size, 0)

function ZipGroup({ title, note, zips, href, primary }: {
  title: string
  note: string
  zips: DeliveryFile[]
  href: (file: DeliveryFile) => string
  primary?: boolean
}) {
  if (!zips.length) return null
  return (
    <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-md">
        <h3 className="font-serif text-xl text-primary">{title}</h3>
        <p className="mt-1 text-muted-foreground">{note} {formatBytes(total(zips))}{zips.length > 1 && ` en ${zips.length} partes`}.</p>
      </div>
      <div className="flex flex-wrap gap-2 sm:max-w-md sm:justify-end">
        {zips.map((zip, index) => (
          <a key={zip.id} href={href(zip)} className={cta({ variant: primary ? "gold" : "outline", size: "sm" })}>
            <Download className="size-4" aria-hidden="true" />
            {zips.length > 1 ? `Parte ${index + 1}` : "Descargar"}
          </a>
        ))}
      </div>
    </div>
  )
}

export default async function DeliveryPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!isSupabaseConfigured() || !isR2Configured()) notFound()
  const { slug } = await params
  const delivery = await fetchDeliveryBySlug(slug)
  if (!delivery) notFound()

  const state = deliveryState(delivery)
  if (state === "closed") {
    return (
      <DeliveryMessage title={`La entrega de ${delivery.title} ya se ha cerrado`}>
        Las fotos estuvieron aquí un tiempo limitado. Si te las has perdido, pídeselas a la pareja.
      </DeliveryMessage>
    )
  }
  if (state !== "open") {
    return (
      <DeliveryMessage title={`Las fotos de ${delivery.title} aún no están listas`}>
        {state === "scheduled"
          ? `Podrás verlas y descargarlas a partir del ${formatDay(delivery.published_at as string)} a las ${formatTime(delivery.published_at as string)}. Guarda este enlace.`
          : "Guarda este enlace y vuelve a entrar en unos días."}
      </DeliveryMessage>
    )
  }
  if (!(await hasAccess(delivery))) {
    return (
      <DeliveryMessage title={`Las fotos de la boda de ${delivery.title}`}>
        <AccessForm slug={slug} />
      </DeliveryMessage>
    )
  }

  const [summary, photos, downloads] = await Promise.all([
    fetchSummary(delivery.id),
    fetchPhotos(delivery, 0),
    fetchDownloads(delivery.id),
  ])
  const videos = downloads.filter(({ kind }) => kind === "video").sort(byPart)
  const light = downloads.filter(({ variant }) => variant === "web").sort(byPart)
  const originals = downloads.filter(({ variant }) => variant === "original").sort(byPart)
  const count = summary?.photos ?? photos.length
  const coverId = delivery.cover_id ?? photos[0]?.id
  const cover = coverId && (await presign("GET", objectKey(delivery.id, coverId, "web"), { until: delivery.expires_at }))
  const href = (file: DeliveryFile) => `/api/entrega/${slug}/descargar/${file.id}`
  const contents = [count > 0 && plural(count, "foto", "fotos"), videos.length > 0 && plural(videos.length, "vídeo", "vídeos")]
    .filter(Boolean)
    .join(" y ")

  return (
    <>
      <DeliveryHeader />
      <main className="bg-background">
        <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-14 pt-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:pb-20">
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element -- imagen privada, ya reducida y con URL que caduca
            <img src={cover} alt="" fetchPriority="high" className="aspect-[4/3] w-full rounded-3xl object-cover object-[50%_30%] lg:order-2 lg:col-span-7" />
          )}
          <div className={cover ? "lg:col-span-5" : "lg:col-span-9"}>
            {delivery.event_date && <p className="text-muted-foreground">{formatEventDate(delivery.event_date)}</p>}
            <h1 className="mt-2 font-serif text-h1 leading-display text-primary">{delivery.title}</h1>
            <p className="mt-5 text-body-lg text-foreground">
              {contents} para ver y descargar hasta el {formatDay(delivery.expires_at as string)}.
            </p>
            <a href="#descargas" className={cta({ size: "md", className: "mt-8" })}>
              <Download className="size-4" aria-hidden="true" />
              Descargar
            </a>
          </div>
        </section>

        <section id="descargas" aria-labelledby="descargas-titulo" className="scroll-mt-6 bg-lino px-4 py-14 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-4xl">
            <h2 id="descargas-titulo" className="font-serif text-h2 leading-heading text-primary">Llévatelo todo</h2>
            <div className="mt-6 divide-y divide-accent/30">
              <ZipGroup primary title="Fotos para el móvil" note="Se ven perfectas en pantalla y ocupan poco." zips={light} href={href} />
              <ZipGroup title="Fotos originales" note="Máxima calidad, para imprimir. Mejor desde un ordenador." zips={originals} href={href} />
              {videos.map((video) => (
                <div key={video.id} className="py-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 max-w-md">
                      <h3 className="flex items-center gap-2 break-words font-serif text-xl text-primary">
                        <Film className="size-5 shrink-0 text-accent-ink" aria-hidden="true" />
                        <span className="min-w-0 break-words">{video.name.replace(/\.[^.]+$/, "")}</span>
                      </h3>
                      <p className="mt-1 text-muted-foreground">Vídeo, {formatBytes(video.size)}.</p>
                    </div>
                    <a href={href(video)} className={cta({ variant: light.length ? "outline" : "gold", size: "sm", className: "self-start sm:self-auto" })}>
                      <Download className="size-4" aria-hidden="true" />
                      Descargar
                    </a>
                  </div>
                  {/\.(mp4|m4v)$/i.test(video.name) && (
                    <video
                      controls playsInline preload="none" poster={cover || undefined} src={href(video)}
                      className="mt-5 aspect-video w-full rounded-2xl bg-primary object-contain"
                    />
                  )}
                </div>
              ))}
            </div>
            {downloads.some(({ kind }) => kind === "zip") && (
              <p className="mt-4 max-w-prose text-sm text-muted-foreground">
                Las descargas completas son archivos ZIP: al abrirlos aparecen todas las fotos. ¿Solo quieres algunas? Abre cada foto y guárdala por separado.
              </p>
            )}
          </div>
        </section>

        {photos.length > 0 && <PhotoGallery slug={slug} title={delivery.title} first={photos} total={count} />}
      </main>
      <DeliveryFooter />
    </>
  )
}
