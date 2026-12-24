import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { MAX_BATCH, MAX_TOTAL_BYTES, PART_BYTES, deliveryState, formatBytes, type DeliveryFile, type PhotoTicket } from "@/lib/deliveries"
import { DELIVERY_FILES, fetchSummary } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { abortUpload, objectKey, objectSizes, presign } from "@/lib/r2"
import { supabaseAdmin } from "@/lib/supabase-admin"

export const maxDuration = 60

/**
 * Subida rápida de fotos: se registran y se cierran por lotes, y cada una va a
 * R2 en una sola petición. Las que pasan de PART_BYTES van por partes (../route.ts).
 */
const registerSchema = z.object({
  delivery_id: z.string().uuid(),
  files: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        size: z.number().int().positive().max(PART_BYTES),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        web_size: z.number().int().positive(),
      }),
    )
    .min(1)
    .max(MAX_BATCH),
})

const sameFile = ({ name, size }: { name: string; size: number }) => `${size}/${name}`

async function isStored({ id, delivery_id, size, web_size }: DeliveryFile): Promise<boolean> {
  const stored = await objectSizes(delivery_id, id)
  return stored.original === size && stored.web === web_size && Boolean(stored.thumb)
}

/** Registra las fotos, o retoma las que se quedaron a medias, y da las URLs en el mismo orden. */
export async function POST(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = registerSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Fotos no admitidas", 400)
  const { delivery_id, files } = parsed.data

  try {
    const supabase = supabaseAdmin()
    const [delivery, existing] = await Promise.all([
      fetchSummary(delivery_id),
      supabase
        .from(DELIVERY_FILES)
        .select("*")
        .eq("delivery_id", delivery_id)
        .neq("kind", "zip")
        .in("size", files.map(({ size }) => size))
        .overrideTypes<DeliveryFile[], { merge: false }>(),
    ])
    if (!delivery) return fail("Esa entrega ya no existe", 404)
    if (deliveryState(delivery) === "closed") return fail("La entrega ya está cerrada", 409)
    if (existing.error) throw existing.error

    const rows = new Map(existing.data.map((row) => [sameFile(row), row]))

    const started = [...new Set(files.map((file) => rows.get(sameFile(file))))].filter((row) => row && !row.ready) as DeliveryFile[]
    await Promise.all(
      started.map(async (row) => {
        // Se empezó por partes y se cortó: las partes sueltas ocupan sitio en R2.
        if (row.upload_id) await abortUpload(objectKey(delivery_id, row.id, "original"), row.upload_id)
        // Llegó entera pero se paró antes de cerrarla: no hace falta repetirla.
        const ready = await isStored(row)
        if (!ready && !row.upload_id) return
        const { error } = await supabase.from(DELIVERY_FILES).update({ ready, upload_id: null }).eq("id", row.id)
        if (error) throw error
        Object.assign(row, { ready, upload_id: null })
      }),
    )

    const missing = [...new Map(files.map((file) => [sameFile(file), file])).entries()].filter(([key]) => !rows.has(key))
    if (missing.length) {
      const { data, error } = await supabase
        .from(DELIVERY_FILES)
        .insert(missing.map(([, file]) => ({ ...file, delivery_id, kind: "photo" })))
        .select("*")
        .overrideTypes<DeliveryFile[], { merge: false }>()
      if (error?.message === "delivery storage full") {
        return fail(`No cabe: entre todas las entregas hay sitio para ${formatBytes(MAX_TOTAL_BYTES)}. Borra una anterior o espera a que se cierre.`, 409)
      }
      if (error) throw error
      for (const row of data) rows.set(sameFile(row), row)
    }

    // La copia ligera puede pesar distinto si la foto se retoma en otro navegador.
    for (const file of files) {
      const row = rows.get(sameFile(file)) as DeliveryFile
      if (row.ready || row.web_size === file.web_size) continue
      const { error } = await supabase.from(DELIVERY_FILES).update({ web_size: file.web_size }).eq("id", row.id)
      if (error) throw error
      row.web_size = file.web_size
    }

    const tickets = await Promise.all(
      files.map(async (file): Promise<PhotoTicket> => {
        const { id, ready } = rows.get(sameFile(file)) as DeliveryFile
        if (ready) return { id, urls: null }
        const [original, web, thumb] = await Promise.all(
          (["original", "web", "thumb"] as const).map((name) => presign("PUT", objectKey(delivery_id, id, name), { hours: 24 })),
        )
        return { id, urls: { original, web, thumb } }
      }),
    )
    return privateJson({ tickets }, 201)
  } catch (error) {
    return unexpected("delivery batch POST", error, "No se ha podido iniciar la subida")
  }
}

const completeSchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(MAX_BATCH) })

/** Da por subidas solo las fotos que están enteras en R2, con sus dos copias. */
export async function PUT(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = completeSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Fotos no válidas", 400)

  try {
    const supabase = supabaseAdmin()
    const { data, error } = await supabase
      .from(DELIVERY_FILES)
      .select("*")
      .eq("kind", "photo")
      .in("id", parsed.data.ids)
      .overrideTypes<DeliveryFile[], { merge: false }>()
    if (error) throw error

    const checked = await Promise.all(
      data.map(async (file) => (file.ready || (await isStored(file)) ? file.id : null)),
    )
    const done = checked.filter((id) => id !== null)
    if (done.length) {
      const { error: updateError } = await supabase.from(DELIVERY_FILES).update({ ready: true, upload_id: null }).in("id", done)
      if (updateError) throw updateError
    }
    return privateJson({ done })
  } catch (error) {
    return unexpected("delivery batch PUT", error, "No se ha podido cerrar la subida")
  }
}
