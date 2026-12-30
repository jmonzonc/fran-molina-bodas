import { z } from "zod"

import { fail, guard, published, unexpected } from "@/lib/admin-guard"
import { STORED_PHOTO, type StoredPhoto } from "@/lib/delete-photos"
import { COPIES_VERSION } from "@/lib/photo-sizes"
import { resizePhoto } from "@/lib/resize-photos"
import { PHOTOS_TABLE, supabaseAdmin } from "@/lib/supabase-admin"

export const maxDuration = 60

const bodySchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(5) })

/** Prepara las copias de fotos que no las tienen al día. */
export async function POST(request: Request) {
  const denied = await guard()
  if (denied) return denied

  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail("Elige entre 1 y 5 fotos", 400)

  const { data, error } = await supabaseAdmin()
    .from(PHOTOS_TABLE)
    .select(STORED_PHOTO)
    .in("id", parsed.data.ids)
    .lt("copies", COPIES_VERSION)
    .overrideTypes<StoredPhoto[], { merge: false }>()
  if (error) return unexpected("photos/sizes POST", error, "No se han podido preparar las fotos")

  let done = 0
  for (const photo of data) {
    try {
      await resizePhoto(photo)
      done++
    } catch (reason) {
      console.error("photos/sizes POST", photo.id, reason)
    }
  }
  return published({ done })
}
