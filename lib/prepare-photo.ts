const MAX_SIDE = 2560
const MIN_SIDE = 1200
const QUALITY = 0.88

/**
 * Reduce la foto en el navegador antes de subirla. Pasar por canvas la
 * convierte a JPEG y elimina los metadatos EXIF, incluida la ubicación GPS.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("El navegador no puede leer este archivo. Expórtalo como JPG.")
  })

  try {
    const longest = Math.max(bitmap.width, bitmap.height)
    if (longest < MIN_SIDE) {
      throw new Error(`La foto es demasiado pequeña: el lado largo debe medir al menos ${MIN_SIDE} px.`)
    }

    const scale = Math.min(1, MAX_SIDE / longest)
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext("2d")
    if (!context) throw new Error("El navegador no ha podido procesar la foto.")
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.imageSmoothingQuality = "high"
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", QUALITY))
    if (!blob) throw new Error("El navegador no ha podido procesar la foto.")
    return blob
  } finally {
    bitmap.close()
  }
}
