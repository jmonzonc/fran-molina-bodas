import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import {
  MAX_DELIVERY_BYTES,
  MAX_FILE_BYTES,
  deliveryState,
  formatBytes,
  type DeliveryFile,
  type UploadTicket,
} from "@/lib/deliveries"
import { DELIVERY_FILES, fetchAdminFiles, fetchFile, fetchSummary, removeFile } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { createUpload, listParts, objectKey, partCount, presign, validParts } from "@/lib/r2"
import { supabaseAdmin } from "@/lib/supabase-admin"

export const maxDuration = 60

const base = {
  delivery_id: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  size: z.number().int().positive().max(MAX_FILE_BYTES),
}

const fileSchema = z.discriminatedUnion("kind", [
  z.object({
    ...base,
    kind: z.literal("photo"),
    type: z.enum(["image/jpeg", "image/png", "image/webp"]),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    web_size: z.number().int().positive(),
  }),
  z.object({ ...base, kind: z.literal("video"), type: z.string().regex(/^video\/[\w.+-]+$/) }),
  z.object({ ...base, kind: z.literal("zip"), type: z.literal("application/zip"), variant: z.enum(["original", "web"]) }),
])

export async function GET(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("delivery"))
  if (!id.success) return fail("Entrega no válida", 400)
  try {
    return privateJson({ files: await fetchAdminFiles(id.data) })
  } catch (error) {
    return unexpected("delivery files GET", error, "No se han podido cargar los archivos")
  }
}

async function findSame(file: z.infer<typeof fileSchema>): Promise<DeliveryFile | null> {
  if (file.kind === "zip") return null
  const { data, error } = await supabaseAdmin()
    .from(DELIVERY_FILES)
    .select("*")
    .eq("delivery_id", file.delivery_id)
    .eq("name", file.name)
    .eq("size", file.size)
    .neq("kind", "zip")
    .maybeSingle<DeliveryFile>()
  if (error) throw error
  return data
}

/** Las partes que ya están en R2, o null si la subida guardada ya no sirve. */
async function resumeParts(file: DeliveryFile): Promise<number[] | null> {
  if (!file.upload_id) return null
  try {
    const parts = await listParts(objectKey(file.delivery_id, file.id, "original"), file.upload_id)
    return validParts(parts, file.size).map(({ number }) => number)
  } catch {
    // R2 descarta a los 7 días las subidas sin terminar.
    return null
  }
}

/** Registra un archivo, o retoma el mismo si se quedó a medias, y da las URLs para subirlo. */
export async function POST(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = fileSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail(`Archivo no admitido. El máximo por archivo es ${formatBytes(MAX_FILE_BYTES)}.`, 400)
  const { type, ...input } = parsed.data

  try {
    let file = await findSame(parsed.data)
    if (file?.ready) return privateJson({ id: file.id, ready: true, parts: [], previews: null } satisfies UploadTicket)

    const supabase = supabaseAdmin()
    if (!file) {
      const delivery = await fetchSummary(input.delivery_id)
      if (!delivery) return fail("Esa entrega ya no existe", 404)
      if (deliveryState(delivery) === "closed") return fail("La entrega ya está cerrada", 409)
      if (delivery.bytes + input.size > MAX_DELIVERY_BYTES) {
        return fail(`La entrega pasaría de ${formatBytes(MAX_DELIVERY_BYTES)}`, 409)
      }
      const { data, error } = await supabase.from(DELIVERY_FILES).insert<Partial<DeliveryFile>>(input).select("*").single<DeliveryFile>()
      if (error) throw error
      file = data
    }

    const key = objectKey(file.delivery_id, file.id, "original")
    let done = await resumeParts(file)
    let uploadId = file.upload_id
    if (!done || !uploadId) {
      uploadId = await createUpload(key, file.name, type)
      done = []
      const { error } = await supabase.from(DELIVERY_FILES).update({ upload_id: uploadId }).eq("id", file.id)
      if (error) throw error
    }

    const pending = Array.from({ length: partCount(file.size) }, (_, i) => i + 1).filter((n) => !done.includes(n))
    const id = uploadId
    const { delivery_id, id: fileId } = file
    const ticket: UploadTicket = {
      id: fileId,
      ready: false,
      parts: await Promise.all(
        pending.map(async (number) => ({
          number,
          url: await presign("PUT", key, { hours: 24, query: { partNumber: String(number), uploadId: id } }),
        })),
      ),
      previews:
        file.kind === "photo"
          ? {
              web: await presign("PUT", objectKey(delivery_id, fileId, "web"), { hours: 24 }),
              thumb: await presign("PUT", objectKey(delivery_id, fileId, "thumb"), { hours: 24 }),
            }
          : null,
    }
    return privateJson(ticket, 201)
  } catch (error) {
    return unexpected("delivery files POST", error, "No se ha podido iniciar la subida")
  }
}

export async function DELETE(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get("id"))
  if (!id.success) return fail("Archivo no válido", 400)
  try {
    const file = await fetchFile(id.data)
    if (file) await removeFile(file)
    return privateJson({ ok: true })
  } catch (error) {
    return unexpected("delivery files DELETE", error, "No se ha podido borrar el archivo. Inténtalo de nuevo.")
  }
}
