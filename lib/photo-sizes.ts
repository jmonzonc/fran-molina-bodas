/** Anchos en píxeles de las copias WebP que se guardan de cada foto. */
export const PHOTO_WIDTHS = [640, 1080, 1600, 1920, 2560] as const

/** Carpeta de las copias dentro del bucket. */
export const SIZES_FOLDER = "v"

export const sizeFile = (id: string, width: number) => `${id}-${width}.webp`

/** Copia más pequeña que cubre el ancho pedido. Pasa por nuestro dominio (rewrites de next.config.ts). */
export const sizeUrl = (id: string, width: number) =>
  `/fotos/${sizeFile(id, PHOTO_WIDTHS.find((size) => size >= width) ?? PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1])}`
