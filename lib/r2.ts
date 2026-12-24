import { createHash, createHmac } from "crypto"
import { AwsClient } from "aws4fetch"

import { PART_BYTES } from "@/lib/deliveries"

/**
 * Cloudflare R2 por su API S3. Solo servidor. El bucket es privado: el
 * navegador sube y descarga con URLs firmadas que caducan.
 */
const env = () => {
  const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET = "entregas" } = process.env
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) return null
  return {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    // El panel de Cloudflare muestra el endpoint con y sin el bucket al final.
    base: `${new URL(R2_ENDPOINT).origin}/${R2_BUCKET}`,
  }
}

export const isR2Configured = () => env() !== null

let cached: { client: AwsClient; base: string } | undefined

function r2() {
  if (cached) return cached
  const config = env()
  if (!config) throw new Error("R2 no configurado")
  const { accessKeyId, secretAccessKey, base } = config
  cached = { base, client: new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto", retries: 3 }) }
  return cached
}

/** Clave propia para firmar las sesiones de los invitados, derivada de la de R2. */
export function gallerySecret(): Buffer {
  const config = env()
  if (!config) throw new Error("R2 no configurado")
  return createHmac("sha256", config.secretAccessKey).update("entregas/sesion").digest()
}

export type ObjectName = "original" | "web" | "thumb"
export const objectKey = (deliveryId: string, fileId: string, name: ObjectName) => `${deliveryId}/${fileId}/${name}`

const HOUR = 3600

/**
 * URL firmada. La fecha de la firma se redondea a la hora: dentro de ella la
 * URL no cambia y el navegador reutiliza la imagen que ya tiene.
 */
export async function presign(
  method: "GET" | "PUT",
  key: string,
  { hours = 12, until, query = {} }: { hours?: number; until?: string | null; query?: Record<string, string> } = {},
): Promise<string> {
  const { client, base } = r2()
  const hour = HOUR * 1000
  const signedAt = Math.floor(Date.now() / hour) * hour
  let expires = (hours + 1) * HOUR
  if (until) expires = Math.max(1, Math.min(expires, Math.floor((Date.parse(until) - signedAt) / 1000)))
  const url = new URL(`${base}/${key}`)
  for (const [name, value] of Object.entries({ ...query, "X-Amz-Expires": String(expires) })) url.searchParams.set(name, value)
  const datetime = new Date(signedAt).toISOString().replace(/[:-]|\.\d{3}/g, "")
  return (await client.sign(url.toString(), { method, aws: { signQuery: true, datetime } })).url
}

async function call(path: string, init: RequestInit & { allow?: number[] } = {}): Promise<string> {
  const { client, base } = r2()
  const { allow = [], ...request } = init
  const response = await client.fetch(`${base}${path}`, { ...request, signal: AbortSignal.timeout(30_000) })
  const body = await response.text()
  // CompleteMultipartUpload puede responder 200 con el error en el cuerpo.
  if ((!response.ok && !allow.includes(response.status)) || (response.ok && body.includes("<Error>"))) {
    throw new Error(`R2 ${request.method ?? "GET"} ${response.status}: ${body.slice(0, 300)}`)
  }
  return body
}

const unescapeXml = (text: string) =>
  text.replace(/&(quot|apos|lt|gt|amp|#34|#39);/g, (_, name: string) =>
    ({ quot: '"', "#34": '"', apos: "'", "#39": "'", lt: "<", gt: ">", amp: "&" })[name] ?? "",
  )

const tag = (xml: string, name: string) => {
  const match = xml.match(new RegExp(`<${name}>([^<]*)</${name}>`))
  return match ? unescapeXml(match[1]) : ""
}

const blocks = (xml: string, name: string) => xml.match(new RegExp(`<${name}>[\\s\\S]*?</${name}>`, "g")) ?? []

const asciiName = (name: string) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]|["\\%]/g, "_")

const encodeName = (name: string) =>
  encodeURIComponent(name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)

export const attachment = (fileName: string) =>
  `attachment; filename="${asciiName(fileName)}"; filename*=UTF-8''${encodeName(fileName)}`

export async function createUpload(key: string, fileName: string, contentType: string): Promise<string> {
  const xml = await call(`/${key}?uploads=`, {
    method: "POST",
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": attachment(fileName),
    },
  })
  const uploadId = tag(xml, "UploadId")
  if (!uploadId) throw new Error("R2 no ha devuelto UploadId")
  return uploadId
}

export interface Part {
  number: number
  etag: string
  size: number
}

export async function listParts(key: string, uploadId: string): Promise<Part[]> {
  const parts: Part[] = []
  let marker = ""
  do {
    const query = new URLSearchParams({ uploadId, "max-parts": "1000", ...(marker && { "part-number-marker": marker }) })
    const xml = await call(`/${key}?${query}`)
    for (const part of blocks(xml, "Part")) {
      parts.push({ number: Number(tag(part, "PartNumber")), etag: tag(part, "ETag"), size: Number(tag(part, "Size")) })
    }
    marker = tag(xml, "IsTruncated") === "true" ? tag(xml, "NextPartNumberMarker") : ""
  } while (marker)
  return parts
}

export const partCount = (size: number) => Math.ceil(size / PART_BYTES)
const partSize = (number: number, size: number) => Math.min(PART_BYTES, size - (number - 1) * PART_BYTES)

/** Partes que ya están enteras en R2; las cortadas o ajenas se vuelven a subir. */
export const validParts = (parts: Part[], size: number) =>
  parts.filter((part) => part.number <= partCount(size) && part.size === partSize(part.number, size))

export async function completeUpload(key: string, uploadId: string, parts: Part[]): Promise<void> {
  const body = `<CompleteMultipartUpload>${parts
    .map(({ number, etag }) => `<Part><PartNumber>${number}</PartNumber><ETag>${etag.replace(/"/g, "&quot;")}</ETag></Part>`)
    .join("")}</CompleteMultipartUpload>`
  await call(`/${key}?${new URLSearchParams({ uploadId })}`, { method: "POST", body })
}

export async function abortUpload(key: string, uploadId: string): Promise<void> {
  await call(`/${key}?${new URLSearchParams({ uploadId })}`, { method: "DELETE", allow: [404] })
}

export async function objectExists(key: string): Promise<boolean> {
  const { client, base } = r2()
  const response = await client.fetch(`${base}/${key}`, { method: "HEAD", signal: AbortSignal.timeout(15_000) })
  if (response.ok) return true
  if (response.status === 404) return false
  throw new Error(`R2 HEAD ${response.status}`)
}

/** Peso de cada objeto de un archivo ("<entrega>/<archivo>/"), en una sola llamada. */
export async function objectSizes(deliveryId: string, fileId: string): Promise<Partial<Record<ObjectName, number>>> {
  const prefix = `${deliveryId}/${fileId}/`
  const listing = await call(`?${new URLSearchParams({ "list-type": "2", prefix })}`)
  return Object.fromEntries(
    blocks(listing, "Contents").map((item) => [tag(item, "Key").slice(prefix.length), Number(tag(item, "Size"))]),
  )
}

/** Borra todo lo que cuelga de un prefijo ("<entrega>/" o "<entrega>/<archivo>/"). */
export async function deletePrefix(prefix: string): Promise<void> {
  if (!/^[0-9a-f-]{36}\/([0-9a-f-]{36}\/)?$/.test(prefix)) throw new Error(`Prefijo no válido: ${prefix}`)
  for (;;) {
    const listing = await call(`?${new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" })}`)
    const keys = blocks(listing, "Contents").map((item) => tag(item, "Key"))
    if (!keys.length) return
    const body = `<Delete><Quiet>true</Quiet>${keys.map((key) => `<Object><Key>${key}</Key></Object>`).join("")}</Delete>`
    await call("?delete=", {
      method: "POST",
      body,
      headers: { "Content-MD5": createHash("md5").update(body).digest("base64") },
    })
  }
}
