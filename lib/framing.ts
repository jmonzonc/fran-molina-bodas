import type { CSSProperties } from "react"

/** Proporción de la foto (ancho / alto) y punto que manda al recortarla, en fracciones de la imagen. */
export interface Framing {
  ratio: number
  x: number
  y: number
}

/** Altura del hueco a la que se lleva el punto: por encima del texto de la tarjeta. */
const TARGET_Y = 0.42

const axis = (size: string, box: string, point: number, target: number) =>
  `clamp(${box} - ${size}, ${(target * 100).toFixed(1)}${box.slice(3)} - ${size} * ${point.toFixed(4)}, 0px)`

/**
 * Posición de una imagen con object-fit: cover que centra el punto en el hueco
 * sin dejar bordes vacíos, tenga la forma que tenga. El contenedor directo
 * necesita container-type: size. Sin datos, manda la clase de la imagen.
 */
export function framingStyle(framing: Framing | null | undefined): CSSProperties | undefined {
  if (!framing) return undefined
  const { ratio, x, y } = framing
  const width = `max(100cqw, 100cqh * ${ratio.toFixed(4)})`
  const height = `max(100cqh, 100cqw / ${ratio.toFixed(4)})`
  return { objectPosition: `${axis(width, "100cqw", x, 0.5)} ${axis(height, "100cqh", y, TARGET_Y)}` }
}
