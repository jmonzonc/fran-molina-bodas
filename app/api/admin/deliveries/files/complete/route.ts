import { z } from "zod"

import { fail, unexpected } from "@/lib/admin-guard"
import { DELIVERY_FILES, fetchFile, removeFile } from "@/lib/deliveries-server"
import { deliveryGuard, privateJson } from "@/lib/delivery-guard"
import { completeUpload, listParts, objectExists, objectKey, partCount, validParts } from "@/lib/r2"
import { supabaseAdmin } from "@/lib/supabase-admin"

export const maxDuration = 60

const schema = z.object({ id: z.string().uuid(), members: z.array(z.string().uuid()).max(5000).optional() })

/** Cierra la subida solo si en R2 están todas las partes con su tamaño exacto. */
export async function POST(request: Request) {
  const denied = await deliveryGuard()
  if (denied) return denied

  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Archivo no válido", 400)

  try {
    const file = await fetchFile(parsed.data.id)
    if (!file) return fail("El archivo ya no existe", 404)
    if (file.ready) return privateJson({ ok: true })

    const key = objectKey(file.delivery_id, file.id, "original")
    // Un reintento tras perder la respuesta: el archivo ya está cerrado en R2.
    if (!(await objectExists(key))) {
      if (!file.upload_id) return fail("La subida no se ha iniciado", 409)
      const parts = validParts(await listParts(key, file.upload_id), file.size)
      if (parts.length !== partCount(file.size)) return fail("El archivo no ha llegado completo. Vuelve a subirlo.", 409)
      await completeUpload(key, file.upload_id, parts)
    }

    const supabase = supabaseAdmin()
    if (file.kind === "zip") {
      const { error } = await supabase.rpc("finish_delivery_zip", { zip: file.id, members: parsed.data.members ?? [] })
      if (error) {
        await removeFile({ ...file, upload_id: null })
        return unexpected("delivery zip", error, "Las fotos han cambiado mientras se preparaba el ZIP. Vuelve a prepararlo.")
      }
      return privateJson({ ok: true })
    }

    if (file.kind === "photo") {
      const previews = await Promise.all(
        (["web", "thumb"] as const).map((name) => objectExists(objectKey(file.delivery_id, file.id, name))),
      )
      if (previews.includes(false)) return fail("Falta la copia ligera de la foto. Vuelve a subirla.", 409)
    }
    const { error } = await supabase.from(DELIVERY_FILES).update({ ready: true, upload_id: null }).eq("id", file.id)
    if (error) throw error
    return privateJson({ ok: true })
  } catch (error) {
    return unexpected("delivery files complete", error, "No se ha podido cerrar la subida")
  }
}
