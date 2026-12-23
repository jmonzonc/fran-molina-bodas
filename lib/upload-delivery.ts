import { downloadZip, predictLength } from "client-zip"

import { api, postJson } from "@/lib/admin-api"
import { MAX_ZIP_BYTES, PART_BYTES, type AdminFile, type UploadTicket, type ZipVariant } from "@/lib/deliveries"

/** Subida desde el navegador de Fran directamente a R2. Solo cliente. */

const WEB = { side: 2048, quality: 0.86 }
const THUMB = { side: 640, quality: 0.78 }
const ATTEMPTS = 6
const PARALLEL_PARTS = 4

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Un corte de conexión no tira horas de subida: cada parte se reintenta durante un minuto. */
async function put(url: string, body: Blob, signal: AbortSignal): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    signal.throwIfAborted()
    const response = await fetch(url, { method: "PUT", body, signal }).catch(() => null)
    signal.throwIfAborted()
    if (response?.ok) return
    if (attempt === ATTEMPTS || response?.status === 403 || response?.status === 404) {
      throw new Error("Se ha cortado la subida. Vuelve a elegir el archivo y seguirá por donde iba.")
    }
    await wait(2 ** attempt * 1000)
  }
}

/** Ejecuta `work` sobre todos los elementos, con un máximo a la vez. */
export async function pool<T>(items: Iterable<T> | AsyncIterable<T>, size: number, work: (item: T) => Promise<void>) {
  const running = new Set<Promise<void>>()
  let failure: { error: unknown } | undefined
  for await (const item of items) {
    if (failure) break
    const task: Promise<void> = work(item)
      .catch((error: unknown) => {
        failure ??= { error }
      })
      .finally(() => running.delete(task))
    running.add(task)
    if (running.size >= size) await Promise.race(running)
  }
  await Promise.all(running)
  if (failure) throw failure.error
}

function draw(source: ImageBitmap | HTMLCanvasElement, { side, quality }: typeof WEB) {
  const scale = Math.min(1, side / Math.max(source.width, source.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(source.width * scale))
  canvas.height = Math.max(1, Math.round(source.height * scale))
  const context = canvas.getContext("2d")
  if (!context) throw new Error("El navegador no ha podido procesar la foto.")
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = "high"
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  const blob = new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("El navegador no ha podido procesar la foto."))),
      "image/jpeg",
      quality,
    ),
  )
  return { canvas, blob }
}

async function makePreviews(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("El navegador no puede leer esta foto. Expórtala como JPG.")
  })
  try {
    const { width, height } = bitmap
    const web = draw(bitmap, WEB)
    const thumb = draw(web.canvas, THUMB)
    return { width, height, web: await web.blob, thumb: await thumb.blob }
  } finally {
    bitmap.close()
  }
}

export const isPhoto = (file: File) => ["image/jpeg", "image/png", "image/webp"].includes(file.type)
export const isVideo = (file: File) => file.type.startsWith("video/")

export async function uploadFile(
  deliveryId: string,
  file: File,
  { signal, onBytes }: { signal: AbortSignal; onBytes: (bytes: number) => void },
): Promise<string> {
  const previews = isPhoto(file) ? await makePreviews(file) : null
  const ticket = await postJson<UploadTicket>("/api/admin/deliveries/files", {
    delivery_id: deliveryId,
    kind: previews ? "photo" : "video",
    type: file.type,
    name: file.name,
    size: file.size,
    ...(previews && { width: previews.width, height: previews.height, web_size: previews.web.size }),
  })
  if (ticket.ready) {
    onBytes(file.size)
    return ticket.id
  }

  const partOf = (number: number) => file.slice((number - 1) * PART_BYTES, number * PART_BYTES)
  const pending = ticket.parts.reduce((sum, { number }) => sum + partOf(number).size, 0)
  onBytes(file.size - pending)

  if (previews && ticket.previews) {
    await Promise.all([put(ticket.previews.web, previews.web, signal), put(ticket.previews.thumb, previews.thumb, signal)])
  }
  await pool(ticket.parts, PARALLEL_PARTS, async ({ number, url }) => {
    const part = partOf(number)
    await put(url, part, signal)
    onBytes(part.size)
  })
  await postJson("/api/admin/deliveries/files/complete", { id: ticket.id })
  return ticket.id
}

// ─── ZIP ──────────────────────────────────────────────────────────────────────

const bytesOf = (file: AdminFile, variant: ZipVariant) => (variant === "web" ? (file.web_size as number) : file.size)
const zipField = { original: "zip_id", web: "web_zip_id" } as const

/** Agrupa las fotos que faltan en ZIP de hasta 2 GB, por orden de nombre. */
export function planZips(files: AdminFile[], variant: ZipVariant): AdminFile[][] {
  const volumes: AdminFile[][] = []
  let room = 0
  for (const file of files) {
    if (file.kind !== "photo" || !file.ready || file[zipField[variant]]) continue
    const bytes = bytesOf(file, variant)
    if (!volumes.length || bytes > room) {
      volumes.push([])
      room = MAX_ZIP_BYTES
    }
    volumes[volumes.length - 1].push(file)
    room -= bytes
  }
  return volumes
}

/** Dos cámaras pueden dar el mismo nombre: dentro del ZIP se numeran. La copia ligera es siempre JPG. */
export function entryNames(files: AdminFile[], variant: ZipVariant): string[] {
  const used = new Set<string>()
  return files.map(({ name }) => {
    const dot = name.lastIndexOf(".")
    const stem = (dot > 0 ? name.slice(0, dot) : name).replace(/[\\/:*?"<>|]/g, "_")
    const extension = variant === "web" ? ".jpg" : dot > 0 ? name.slice(dot) : ""
    let entry = `${stem}${extension}`
    for (let n = 2; used.has(entry.toLowerCase()); n++) entry = `${stem} (${n})${extension}`
    used.add(entry.toLowerCase())
    return entry
  })
}

/** Trocea un flujo en partes iguales de PART_BYTES, sin tener el ZIP entero en memoria. */
async function* slices(stream: ReadableStream<Uint8Array<ArrayBuffer>>) {
  const reader = stream.getReader()
  let chunks: Uint8Array<ArrayBuffer>[] = []
  let size = 0
  let number = 1
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      let rest = value
      while (size + rest.length >= PART_BYTES) {
        const cut = PART_BYTES - size
        yield { number: number++, body: new Blob([...chunks, rest.subarray(0, cut)]) }
        rest = rest.subarray(cut)
        chunks = []
        size = 0
      }
      if (rest.length) {
        chunks.push(rest)
        size += rest.length
      }
    }
    if (size) yield { number, body: new Blob(chunks) }
  } finally {
    await reader.cancel().catch(() => undefined)
  }
}

async function readSource(file: AdminFile, variant: ZipVariant, local: File | undefined, signal: AbortSignal): Promise<Blob> {
  if (local && variant === "original") return local
  for (let attempt = 1; ; attempt++) {
    const blob = await api<{ url: string }>(`/api/admin/deliveries/files/source?id=${file.id}&variant=${variant}`, { signal })
      .then(({ url }) => fetch(url, { signal, cache: "no-store" }))
      .then((response) => (response.ok ? response.blob() : null))
      .catch(() => null)
    signal.throwIfAborted()
    if (blob && blob.size === bytesOf(file, variant)) return blob
    if (attempt === ATTEMPTS) throw new Error(`No se ha podido leer ${file.name} para meterla en el ZIP.`)
    await wait(2 ** attempt * 1000)
  }
}

export async function uploadZip(
  deliveryId: string,
  name: string,
  photos: AdminFile[],
  variant: ZipVariant,
  local: Map<string, File>,
  { signal, onBytes }: { signal: AbortSignal; onBytes: (bytes: number) => void },
): Promise<void> {
  const names = entryNames(photos, variant)
  const size = Number(predictLength(photos.map((photo, i) => ({ name: names[i], size: bytesOf(photo, variant) }))))
  const ticket = await postJson<UploadTicket>("/api/admin/deliveries/files", {
    delivery_id: deliveryId,
    kind: "zip",
    type: "application/zip",
    variant,
    name,
    size,
  })
  const urls = new Map(ticket.parts.map(({ number, url }) => [number, url]))

  async function* entries() {
    for (const [i, photo] of photos.entries()) {
      const input = await readSource(photo, variant, local.get(photo.id), signal)
      yield { name: names[i], input, size: input.size, lastModified: local.get(photo.id)?.lastModified ?? Date.now() }
    }
  }

  const { body } = downloadZip(entries())
  if (!body) throw new Error("El navegador no ha podido preparar el ZIP.")
  await pool(slices(body as ReadableStream<Uint8Array<ArrayBuffer>>), PARALLEL_PARTS, async (part) => {
    const url = urls.get(part.number)
    if (!url) throw new Error("El ZIP no ha salido con el tamaño previsto. Vuelve a prepararlo.")
    await put(url, part.body, signal)
    onBytes(part.body.size)
  })
  await postJson("/api/admin/deliveries/files/complete", { id: ticket.id, members: photos.map(({ id }) => id) })
}
