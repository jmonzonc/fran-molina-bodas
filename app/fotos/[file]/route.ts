import { SIZES_FOLDER } from "@/lib/photo-sizes"
import { PHOTOS_BUCKET, supabaseAdmin } from "@/lib/supabase-admin"

const FILE = /^([0-9a-f-]{36}-\d{3,4})\.(avif|webp)$/
const TIMEOUT = 10_000
const YEAR = 31536000

function download(file: string): Promise<Response | null> {
  const { data } = supabaseAdmin().storage.from(PHOTOS_BUCKET).getPublicUrl(`${SIZES_FOLDER}/${file}`)
  return fetch(data.publicUrl, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) }).catch(() => null)
}

const send = (photo: Response, type: string, seconds: number) =>
  new Response(photo.body, {
    headers: {
      "Content-Type": `image/${type}`,
      "Cache-Control": `public, max-age=${seconds}`,
      "Vercel-CDN-Cache-Control": `public, max-age=${seconds}`,
    },
  })

/**
 * Copias de las fotos del portfolio. Pasan por aquí y no por un rewrite porque Supabase
 * añade una cookie y Vercel no guarda en caché las respuestas que la llevan.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const [file, name, type] = FILE.exec((await params).file) ?? []
  if (!file) return new Response(null, { status: 404 })

  const photo = await download(file)
  if (photo?.ok) return send(photo, type, YEAR)

  // Las primeras copias eran WebP: sirven, por poco tiempo, hasta que se prepara la AVIF.
  const old = type === "avif" ? await download(`${name}.webp`) : null
  if (old?.ok) return send(old, "webp", 60)

  return new Response(null, { status: photo && photo.status < 500 ? 404 : 502, headers: { "Cache-Control": "no-store" } })
}
