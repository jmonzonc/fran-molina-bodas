/**
 * Cuadrícula editorial de 3 columnas: alterna piezas altas y apaisadas y
 * cierra la última fila sin huecos sea cual sea el número de fotos.
 */
type Span = "" | "md:row-span-2" | "md:col-span-2" | "md:col-span-3"

const PATTERN: Span[] = ["md:row-span-2", "", "", "md:col-span-2", "", "md:col-span-2"]

/** Cómo se cierra el mosaico cuando sobran 1, 2… 5 fotos tras los grupos de seis. */
const TAIL: Span[][] = [
  [],
  ["md:col-span-3"],
  ["md:col-span-2", ""],
  ["", "", ""],
  ["md:row-span-2", "", "", "md:col-span-2"],
  ["md:row-span-2", "", "", "md:col-span-2", "md:col-span-3"],
]

/**
 * Ancho al que se pinta la foto, no el de la tarjeta: con object-cover, una
 * apaisada 3:2 en la pieza alta (37 rem) ocupa 56 rem aunque se recorte. En
 * móvil las filas miden 18 rem: 27 rem de foto, más que una pantalla estrecha.
 */
const MOBILE_SIZES = "(max-width: 767px) max(100vw, 27rem)"
const SIZES: Record<Span, string> = {
  "md:row-span-2": `${MOBILE_SIZES}, 56rem`,
  "": `${MOBILE_SIZES}, 27rem`,
  "md:col-span-2": `${MOBILE_SIZES}, (max-width: 1280px) 66vw, 52rem`,
  "md:col-span-3": `${MOBILE_SIZES}, (max-width: 1280px) 100vw, 80rem`,
}

export const MOSAIC_GRID = "velo grid auto-rows-[18rem] grid-cols-1 gap-4 sm:gap-5 md:grid-flow-dense md:grid-cols-3"

export function mosaicCell(index: number, total: number): { span: Span; sizes: string } {
  const tailStart = total - (total % PATTERN.length)
  const span =
    index < tailStart ? PATTERN[index % PATTERN.length] : TAIL[total % PATTERN.length][index - tailStart]
  return { span, sizes: SIZES[span] }
}
