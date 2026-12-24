import { downloadZip, predictLength } from "client-zip"

import { postJson, sendJson } from "@/lib/admin-api"
import { MAX_BATCH, MAX_ZIP_BYTES, PART_BYTES, type AdminFile, type PhotoTicket, type UploadTicket } from "@/lib/deliveries"
import { makePreviews, type Previews } from "@/lib/photo-previews"
import { ATTEMPTS, batcher, limiter, pool, retry, wait } from "@/lib/upload-queue"

/** Subida desde el navegador de Fran directamente a R2. Solo cliente. */

const PARALLEL_PARTS = 6
/** Fotos en marcha entre preparar, registrar, subir y cerrar. */
const PHOTOS_IN_FLIGHT = 48
/** Fotos cuyos bytes viajan a la vez. */
const PHOTOS_ON_WIRE = 8
const ZIP_READS_AHEAD = 12

interface Options {
  signal: AbortSignal
  onBytes: (bytes: number) => void
}

/** Un corte de conexión no tira horas de subida: cada petición se reintenta durante un minuto. */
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

// ─── Copias ligeras ───────────────────────────────────────────────────────────

const UNREADABLE = "El navegador no puede leer esta foto. Expórtala como JPG."

/** Prepara las copias en varios hilos: decodificar y comprimir es lo que más tarda de cada foto. */
function previewMaker() {
  const { hardwareConcurrency: cores = 4, deviceMemory: memory = 8 } = navigator as Navigator & { deviceMemory?: number }
  const threads = Math.min(8, Math.max(2, cores - 2), memory < 8 ? 2 : 8)
  const turn = limiter(threads)
  const idle: Worker[] = []
  const all: Worker[] = []
  let usable = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined"

  const inWorker = (file: File) =>
    new Promise<Previews | null>((resolve, reject) => {
      let worker = idle.pop()
      if (!worker) {
        worker = new Worker(new URL("./photo-previews.worker.ts", import.meta.url), { type: "module" })
        all.push(worker)
      }
      const current = worker
      current.onmessage = ({ data }: MessageEvent<Previews | null>) => {
        idle.push(current)
        resolve(data)
      }
      current.onerror = () => reject(new Error("worker"))
      current.postMessage(file)
    })

  return {
    make: (file: File): Promise<Previews> =>
      turn(async () => {
        if (usable) {
          const previews = await inWorker(file).catch(() => {
            usable = false
            return null
          })
          if (previews) return previews
        }
        return makePreviews(file).catch(() => {
          throw new Error(UNREADABLE)
        })
      }),
    close: () => all.forEach((worker) => worker.terminate()),
  }
}

/** Copias ligeras recién subidas, para meterlas en el ZIP sin volver a descargarlas. */
const recent = new Map<string, Blob>()

export const isPhoto = (file: File) => ["image/jpeg", "image/png", "image/webp"].includes(file.type)
export const isVideo = (file: File) => file.type.startsWith("video/")

/** Foto que cabe en una sola petición: va por la vía rápida, en lotes. */
export const isQuickPhoto = (file: File) => isPhoto(file) && file.size <= PART_BYTES

/**
 * Sube muchas fotos a la vez. Cada una avanza por su cuenta: copias ligeras en
 * otro hilo, registro en lote, bytes a R2 y cierre en lote.
 */
export async function uploadPhotos(
  deliveryId: string,
  files: File[],
  { signal, onBytes, onDone, onError }: Options & { onDone: () => void; onError: (file: File, error: Error) => void },
): Promise<void> {
  const previews = previewMaker()
  const wire = limiter(PHOTOS_ON_WIRE)
  const register = batcher(MAX_BATCH, (photos: { name: string; size: number; width: number; height: number; web_size: number }[]) =>
    retry(() => postJson<{ tickets: PhotoTicket[] }>("/api/admin/deliveries/files/batch", { delivery_id: deliveryId, files: photos }), signal).then(
      ({ tickets }) => tickets,
    ),
  )
  const complete = batcher(
    MAX_BATCH,
    (ids: string[]) =>
      retry(() => sendJson<{ done: string[] }>("PUT", "/api/admin/deliveries/files/batch", { ids }), signal).then(({ done }) =>
        ids.map((id) => done.includes(id)),
      ),
    // Cerrar no frena a nadie: se espera un poco más para juntar más fotos por llamada.
    800,
  )

  const upload = async (file: File) => {
    const { width, height, web, thumb } = await previews.make(file)
    signal.throwIfAborted()
    const { id, urls } = await register({ name: file.name, size: file.size, width, height, web_size: web.size })
    if (urls) {
      await wire(() => Promise.all([put(urls.original, file, signal), put(urls.web, web, signal), put(urls.thumb, thumb, signal)]))
      recent.set(id, web)
    }
    onBytes(file.size)
    if (urls && !(await complete(id))) throw new Error("La foto no ha llegado completa. Vuelve a elegirla.")
    onDone()
  }

  try {
    await pool(files, PHOTOS_IN_FLIGHT, async (file) => {
      signal.throwIfAborted()
      await upload(file).catch((error: Error) => {
        signal.throwIfAborted()
        onError(file, error)
      })
    })
  } finally {
    previews.close()
  }
}

/** Vídeos y fotos muy grandes: por partes, que se reanudan. */
export async function uploadFile(deliveryId: string, file: File, { signal, onBytes }: Options): Promise<void> {
  const previews = isPhoto(file)
    ? await makePreviews(file).catch(() => {
        throw new Error(UNREADABLE)
      })
    : null
  const ticket = await retry(
    () =>
      postJson<UploadTicket>("/api/admin/deliveries/files", {
        delivery_id: deliveryId,
        kind: previews ? "photo" : "video",
        type: file.type,
        name: file.name,
        size: file.size,
        ...(previews && { width: previews.width, height: previews.height, web_size: previews.web.size }),
      }),
    signal,
  )
  if (ticket.ready) return onBytes(file.size)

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
  await retry(() => postJson("/api/admin/deliveries/files/complete", { id: ticket.id }), signal)
}

// ─── ZIP ──────────────────────────────────────────────────────────────────────

const bytesOf = (file: AdminFile) => file.web_size as number

/** Agrupa las copias ligeras que faltan en ZIP de hasta 2 GB, por orden de nombre. */
export function planZips(files: AdminFile[]): AdminFile[][] {
  const volumes: AdminFile[][] = []
  let room = 0
  for (const file of files) {
    if (file.kind !== "photo" || !file.ready || file.zip_id) continue
    const bytes = bytesOf(file)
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
export function entryNames(files: AdminFile[]): string[] {
  const used = new Set<string>()
  return files.map(({ name }) => {
    const stem = name.replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|]/g, "_")
    let entry = `${stem}.jpg`
    for (let n = 2; used.has(entry.toLowerCase()); n++) entry = `${stem} (${n}).jpg`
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

/** Lee las copias ligeras en orden, varias por delante: de memoria si se acaban de subir, si no de R2. */
async function* readSources(files: AdminFile[], signal: AbortSignal) {
  const sign = batcher(MAX_BATCH, (ids: string[]) =>
    retry(() => postJson<{ urls: Record<string, string> }>("/api/admin/deliveries/files/source", { ids }), signal).then(({ urls }) =>
      ids.map((id): string | undefined => urls[id]),
    ),
  )
  const read = async (file: AdminFile): Promise<Blob> => {
    const kept = recent.get(file.id)
    if (kept?.size === bytesOf(file)) return kept
    for (let attempt = 1; ; attempt++) {
      const url = await sign(file.id)
      const blob = url
        ? await fetch(url, { signal, cache: "no-store" })
            .then((response) => (response.ok ? response.blob() : null))
            .catch(() => null)
        : null
      signal.throwIfAborted()
      if (blob?.size === bytesOf(file)) return blob
      if (attempt === ATTEMPTS) throw new Error(`No se ha podido leer ${file.name} para meterla en el ZIP.`)
      await wait(2 ** attempt * 1000)
    }
  }

  const ahead: Promise<Blob>[] = []
  for (let next = 0; next < files.length || ahead.length; ) {
    while (next < files.length && ahead.length < ZIP_READS_AHEAD) {
      const reading = read(files[next++])
      // El fallo se ve al llegar su turno; mientras, que no salte como error sin atender.
      reading.catch(() => undefined)
      ahead.push(reading)
    }
    yield await (ahead.shift() as Promise<Blob>)
  }
}

export async function uploadZip(
  deliveryId: string,
  name: string,
  photos: AdminFile[],
  { signal, onBytes }: Options,
): Promise<void> {
  const names = entryNames(photos)
  const size = Number(predictLength(photos.map((photo, i) => ({ name: names[i], size: bytesOf(photo) }))))
  const ticket = await postJson<UploadTicket>("/api/admin/deliveries/files", {
    delivery_id: deliveryId,
    kind: "zip",
    type: "application/zip",
    name,
    size,
  })
  const urls = new Map(ticket.parts.map(({ number, url }) => [number, url]))

  async function* entries() {
    let i = 0
    for await (const input of readSources(photos, signal)) {
      yield { name: names[i++], input, size: input.size, lastModified: Date.now() }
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
  await retry(() => postJson("/api/admin/deliveries/files/complete", { id: ticket.id, members: photos.map(({ id }) => id) }), signal)
  for (const { id } of photos) recent.delete(id)
}
