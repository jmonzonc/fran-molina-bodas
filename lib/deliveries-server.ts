import {
  PAGE_SIZE,
  deliveryState,
  type AdminFile,
  type Delivery,
  type DeliveryFile,
  type DeliverySummary,
  type GalleryPhoto,
} from "@/lib/deliveries"
import { abortUpload, deletePrefix, objectKey, presign } from "@/lib/r2"
import { supabaseAdmin } from "@/lib/supabase-admin"

export const DELIVERIES = "deliveries"
export const DELIVERY_FILES = "delivery_files"
export const DELIVERY_SUMMARY = "delivery_summary"

/** PostgREST corta las respuestas en 1000 filas. */
const ROWS = 1000

export async function fetchDeliveries(): Promise<DeliverySummary[]> {
  const { data, error } = await supabaseAdmin()
    .from(DELIVERY_SUMMARY)
    .select("*")
    .order("created_at", { ascending: false })
    .overrideTypes<DeliverySummary[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data
}

export async function fetchSummary(id: string): Promise<DeliverySummary | null> {
  const { data, error } = await supabaseAdmin().from(DELIVERY_SUMMARY).select("*").eq("id", id).maybeSingle<DeliverySummary>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data
}

export async function fetchDeliveryBySlug(slug: string): Promise<Delivery | null> {
  const { data, error } = await supabaseAdmin().from(DELIVERIES).select("*").eq("slug", slug).maybeSingle<Delivery>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data
}

export async function fetchFile(id: string): Promise<DeliveryFile | null> {
  const { data, error } = await supabaseAdmin().from(DELIVERY_FILES).select("*").eq("id", id).maybeSingle<DeliveryFile>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data
}

export async function fetchAdminFiles(deliveryId: string): Promise<AdminFile[]> {
  const files: DeliveryFile[] = []
  for (let from = 0; ; from += ROWS) {
    const { data, error } = await supabaseAdmin()
      .from(DELIVERY_FILES)
      .select("*")
      .eq("delivery_id", deliveryId)
      .order("name")
      .order("id")
      .range(from, from + ROWS - 1)
      .overrideTypes<DeliveryFile[], { merge: false }>()
    if (error) throw new Error(`Supabase: ${error.message}`)
    files.push(...data)
    if (data.length < ROWS) break
  }
  return Promise.all(
    files.map(async ({ delivery_id, upload_id: _uploadId, ...file }) => ({
      ...file,
      thumb: file.kind === "photo" && file.ready ? await presign("GET", objectKey(delivery_id, file.id, "thumb")) : null,
    })),
  )
}

export async function fetchPhotos(delivery: Delivery, from: number): Promise<GalleryPhoto[]> {
  const { data, error } = await supabaseAdmin()
    .from(DELIVERY_FILES)
    .select("id, name, width, height")
    .eq("delivery_id", delivery.id)
    .eq("kind", "photo")
    .eq("ready", true)
    .order("name")
    .order("id")
    .range(from, from + PAGE_SIZE - 1)
    .overrideTypes<{ id: string; name: string; width: number; height: number }[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  const until = delivery.expires_at
  return Promise.all(
    data.map(async (photo) => ({
      ...photo,
      thumb: await presign("GET", objectKey(delivery.id, photo.id, "thumb"), { until }),
      web: await presign("GET", objectKey(delivery.id, photo.id, "web"), { until }),
    })),
  )
}

/** Vídeos y ZIP listos para descargar. */
export async function fetchDownloads(deliveryId: string): Promise<DeliveryFile[]> {
  const { data, error } = await supabaseAdmin()
    .from(DELIVERY_FILES)
    .select("*")
    .eq("delivery_id", deliveryId)
    .in("kind", ["video", "zip"])
    .eq("ready", true)
    .order("name")
    .overrideTypes<DeliveryFile[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  return data
}

/** Primero R2 y luego la fila: si algo falla a medias, se puede reintentar. */
export async function removeFile(file: DeliveryFile): Promise<void> {
  const ids = [file.id]
  // Los ZIP que la contienen también: una foto retirada no puede seguir dentro.
  if (file.zip_id) ids.push(file.zip_id)
  if (file.web_zip_id) ids.push(file.web_zip_id)
  if (file.upload_id) await abortUpload(objectKey(file.delivery_id, file.id, "original"), file.upload_id)
  for (const id of ids) await deletePrefix(`${file.delivery_id}/${id}/`)
  const { error } = await supabaseAdmin().from(DELIVERY_FILES).delete().in("id", ids)
  if (error) throw new Error(`Supabase: ${error.message}`)
}

/** Vacía la entrega en R2, incluidas las subidas a medias, que también ocupan. */
export async function removeAllFiles(deliveryId: string): Promise<void> {
  const supabase = supabaseAdmin()
  const { data, error } = await supabase
    .from(DELIVERY_FILES)
    .select("id, upload_id")
    .eq("delivery_id", deliveryId)
    .not("upload_id", "is", null)
    .overrideTypes<{ id: string; upload_id: string }[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)
  for (const { id, upload_id } of data) await abortUpload(objectKey(deliveryId, id, "original"), upload_id)
  await deletePrefix(`${deliveryId}/`)
  const { error: rowsError } = await supabase.from(DELIVERY_FILES).delete().eq("delivery_id", deliveryId)
  if (rowsError) throw new Error(`Supabase: ${rowsError.message}`)
}

/** Borra los archivos de las entregas caducadas. La ficha queda en el panel. */
export async function purgeExpired(): Promise<{ purged: number; failed: number }> {
  const supabase = supabaseAdmin()
  const { data, error } = await supabase
    .from(DELIVERIES)
    .select("*")
    .lte("expires_at", new Date().toISOString())
    .is("purged_at", null)
    .overrideTypes<Delivery[], { merge: false }>()
  if (error) throw new Error(`Supabase: ${error.message}`)

  let purged = 0
  for (const delivery of data) {
    if (deliveryState(delivery) !== "closed") continue
    try {
      await removeAllFiles(delivery.id)
      const { error: updateError } = await supabase
        .from(DELIVERIES)
        .update({ purged_at: new Date().toISOString() })
        .eq("id", delivery.id)
      if (updateError) throw new Error(`Supabase: ${updateError.message}`)
      purged++
    } catch (cause) {
      console.error("entregas: no se ha podido vaciar", delivery.id, cause)
    }
  }
  return { purged, failed: data.length - purged }
}
