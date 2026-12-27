/** Anchos en píxeles de las copias WebP que se guardan de cada foto. */
export const PHOTO_WIDTHS = [640, 1080, 1600, 1920, 2560] as const

/** Carpeta de las copias dentro del bucket. */
export const SIZES_FOLDER = "v"

export const sizeFile = (id: string, width: number) => `${id}-${width}.webp`

/** Copia más pequeña que cubre el ancho pedido. Pasa por nuestro dominio (rewrites de next.config.ts). */
export const sizeUrl = (id: string, width: number) =>
  `/fotos/${sizeFile(id, PHOTO_WIDTHS.find((size) => size >= width) ?? PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1])}`

/** Fotos iniciales del portfolio que también usan otras páginas: su archivo en Supabase y su id en portfolio_photos. */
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

const fileName = (url: string) => decodeURIComponent(url.split("?")[0].split("/").pop() ?? "")

/** Dirección de la copia de una foto fija, o undefined si no tiene. Las de public/images salen de scripts/image-sizes.mjs. */
export function fixedCopy(image: string): ((width: number) => string) | undefined {
  if (image.startsWith("/images/")) {
    const name = fileName(image).replace(/\.\w+$/, "")
    return (width) => sizeUrl(name, width).replace("/fotos/", "/images/v/")
  }
  if (!image.includes("/object/sign/")) return undefined
  const number = FIXED_PHOTOS[fileName(image)]
  return number ? (width) => sizeUrl(`00000000-0000-4000-8000-${String(number).padStart(12, "0")}`, width) : undefined
}

export interface SizedPhoto {
  id: number | string
  image: string
  resized?: boolean
}

export const photoCopy = ({ id, image, resized }: SizedPhoto) =>
  resized ? (width: number) => sizeUrl(String(id), width) : fixedCopy(image)
