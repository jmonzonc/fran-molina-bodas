import { SIZES_FOLDER } from "@/lib/photo-sizes"
import { PHOTOS_BUCKET, SUPABASE_URL } from "@/lib/supabase-admin"

// Las WebP son las primeras copias: las siguen pidiendo las páginas que ya estaban abiertas.
const FILE = /^[0-9a-f-]{36}-\d{3,4}\.(avif|webp)$/
const TIMEOUT = 10_000
const CACHE = "public, max-age=31536000"

const download = (file: string, version: string): Promise<Response | null> =>
  fetch(`${SUPABASE_URL}/storage/v1/object/public/${PHOTOS_BUCKET}/${SIZES_FOLDER}/${file}?v=${version}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  }).catch(() => null)

/**
 * Copias de las fotos del portfolio. Pasan por aquí y no por un rewrite porque Supabase
 * añade una cookie y Vercel no guarda en caché las respuestas que la llevan.
 */
export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  const [file, type] = FILE.exec((await params).file) ?? []
  if (!file) return new Response(null, { status: 404 })

  // La caché de Supabase dura un año y también distingue por dirección.
  const version = new URL(request.url).searchParams.get("v") ?? ""
  const photo = await download(file, /^\d{1,3}$/.test(version) ? version : "1")
  if (!photo?.ok) {
    return new Response(null, { status: photo && photo.status < 500 ? 404 : 502, headers: { "Cache-Control": "no-store" } })
  }
  return new Response(photo.body, {
    headers: { "Content-Type": `image/${type}`, "Cache-Control": CACHE, "Vercel-CDN-Cache-Control": CACHE },
  })
}
