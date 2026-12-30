/** Anchos en píxeles de las copias AVIF que se guardan de cada foto. */
export const PHOTO_WIDTHS = [640, 1080, 1600, 1920, 2560] as const

/** Subirlo al cambiar los ajustes de las copias (lib/resize-photos.ts): el panel las rehace y la web pide las nuevas. */
export const COPIES_VERSION = 2

/** Carpeta de las copias dentro del bucket. */
export const SIZES_FOLDER = "v"

export const sizeFile = (id: string, width: number) => `${id}-${width}.avif`

/** Copia más pequeña que cubre el ancho pedido. Pasa por nuestro dominio (app/fotos). La versión evita la caché de copias anteriores. */
export const sizeUrl = (id: string, width: number, version: number) =>
  `/fotos/${sizeFile(id, PHOTO_WIDTHS.find((size) => size >= width) ?? PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1])}?v=${version}`

/** Fotos iniciales del portfolio que también usan otras páginas: su archivo en Supabase y su número en portfolio_photos. */
const FIXED_PHOTOS: Record<string, number> = {
  "2025_09_27 BODA BERTA&SANTI 006384.JPG": 1,
  "post4.JPG": 2,
  "_A741341.JPG": 3,
  "2025_05_10_ANGELA&ANGEL 2081.JPG": 4,
  "1.JPG": 5,
  "2025_09_27 BODA BERTA&SANTI 006030.JPG": 6,
  "AN4A5940.JPG": 7,
  "4.JPG": 8,
  "01.JPG": 9,
  "2 (1).JPG": 10,
  "2025_05_10_ANGELA&ANGEL 3052.JPG": 11,
  "2025_09_27 BODA BERTA&SANTI 008629.jpg": 12,
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

export interface SizedPhoto {
  id: number | string
  image: string
  copies?: number
}

/** Id con el que se guardaron las copias de la foto, o undefined si no las tiene. */
export function copyId({ id, image, copies }: SizedPhoto): string | undefined {
  if (UUID.test(String(id))) return copies ? String(id) : undefined
  if (!image.includes("/object/sign/")) return undefined
  const number = FIXED_PHOTOS[decodeURIComponent(image.split("?")[0].split("/").pop() ?? "")]
  return number ? `00000000-0000-4000-8000-${String(number).padStart(12, "0")}` : undefined
}
