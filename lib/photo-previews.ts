/** Copias ligeras de una foto. Funciona igual en un worker que en la página. */

const WEB = { side: 2048, quality: 0.86 }
const THUMB = { side: 640, quality: 0.78 }

export interface Previews {
  width: number
  height: number
  web: Blob
  thumb: Blob
}

function makeCanvas(width: number, height: number): OffscreenCanvas | HTMLCanvasElement {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(width, height)
  return Object.assign(document.createElement("canvas"), { width, height })
}

function toJpeg(canvas: OffscreenCanvas | HTMLCanvasElement, quality: number): Promise<Blob> {
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type: "image/jpeg", quality })
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("canvas"))), "image/jpeg", quality),
  )
}

function draw(source: ImageBitmap | OffscreenCanvas | HTMLCanvasElement, { side, quality }: typeof WEB) {
  const scale = Math.min(1, side / Math.max(source.width, source.height))
  const canvas = makeCanvas(Math.max(1, Math.round(source.width * scale)), Math.max(1, Math.round(source.height * scale)))
  // En memoria y no en la gráfica: con varias fotos a la vez es más rápido.
  const context = canvas.getContext("2d", { willReadFrequently: true }) as
    | OffscreenCanvasRenderingContext2D
    | CanvasRenderingContext2D
    | null
  if (!context) throw new Error("canvas")
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = "high"
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  return { canvas, blob: toJpeg(canvas, quality) }
}

export async function makePreviews(file: File): Promise<Previews> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  try {
    const { width, height } = bitmap
    const web = draw(bitmap, WEB)
    const thumb = draw(web.canvas, THUMB)
    const [webBlob, thumbBlob] = await Promise.all([web.blob, thumb.blob])
    return { width, height, web: webBlob, thumb: thumbBlob }
  } finally {
    bitmap.close()
  }
}
