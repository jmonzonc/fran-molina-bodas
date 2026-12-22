import type { SVGProps } from "react"

/**
 * Iconos de trazo propios, con el mismo grosor y la misma caja de 48. Los trazos
 * llevan pathLength=1: dentro de un .group se vuelven a dibujar al pasar por
 * encima (globals.css, .trazo).
 */
const OLIVE = [
  "M11 40C17 33 23 25 33 12.5",
  "M14.6 35.7C17.9 37.6 22.1 36.3 24.3 34.2C21.6 32.7 17.2 32.8 14.6 35.7Z",
  "M14.6 35.7C16.9 32.6 16.1 28.2 14.2 25.9C12.5 28.4 12.1 32.8 14.6 35.7Z",
  "M19.5 29.6C22.4 31.3 26.3 30.1 28.2 28.1C25.7 26.9 21.7 27.0 19.5 29.6Z",
  "M19.5 29.6C21.5 26.8 20.7 22.9 18.9 20.8C17.4 23.1 17.1 27.1 19.5 29.6Z",
  "M25.0 22.6C27.6 24.2 31.1 23.1 32.8 21.3C30.6 20.2 27.0 20.3 25.0 22.6Z",
  "M25.0 22.6C26.8 20.1 26.0 16.6 24.4 14.7C23.1 16.8 22.9 20.4 25.0 22.6Z",
  "M33.0 12.5C35.6 12.0 37.2 9.3 37.3 7.2C35.2 7.7 33.0 9.8 33.0 12.5Z",
]

const WREATH_HALF = [
  "M24 42C8 40 4 24 12 11",
  "M15.2 38.8C16.2 36.6 15.0 34.1 13.3 33.0C12.6 34.9 13.0 37.6 15.2 38.8Z",
  "M15.2 38.8C13.3 37.3 10.5 37.9 9.1 39.2C10.7 40.4 13.5 40.6 15.2 38.8Z",
  "M10.2 33.3C12.0 31.9 12.0 29.3 11.1 27.8C9.7 29.0 8.9 31.4 10.2 33.3Z",
  "M10.2 33.3C9.2 31.3 6.8 30.6 5.0 31.1C5.9 32.7 8.0 34.1 10.2 33.3Z",
  "M8.1 26.2C10.1 25.7 11.1 23.5 10.9 21.9C9.3 22.4 7.7 24.1 8.1 26.2Z",
  "M8.1 26.2C8.1 24.1 6.2 22.6 4.6 22.4C4.7 24.1 6.0 26.0 8.1 26.2Z",
  "M8.8 18.2C10.7 18.4 12.2 16.9 12.6 15.4C11.1 15.3 9.2 16.3 8.8 18.2Z",
  "M8.8 18.2C9.5 16.4 8.4 14.6 7.0 13.9C6.6 15.3 7.1 17.4 8.8 18.2Z",
  "M12.0 11.0C13.7 10.5 14.4 8.7 14.2 7.3C12.9 7.8 11.7 9.3 12.0 11.0Z",
]

function Icon({ children, className = "", ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`trazo ${className}`}
      {...rest}
    >
      {children}
    </svg>
  )
}

/** Rama de olivo: preboda */
export function OliveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      {OLIVE.map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
    </Icon>
  )
}

/** Alianzas entrelazadas: la boda */
export function RingsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      {/* Cada arco se interrumpe donde la otra alianza pasa por encima */}
      <path d="M25.4 15.9A12 12 0 1 0 28.2 28.6" pathLength={1} />
      <path d="M27.4 18.1A12 12 0 0 1 28.9 25.4" pathLength={1} />
      <path d="M20.6 32.1A12 12 0 1 0 19.1 22" pathLength={1} />
      <path d="M18.9 25.4A12 12 0 0 0 19.4 29.9" pathLength={1} />
    </Icon>
  )
}

/** Sol sobre el mar: postboda */
export function SeaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      <path d="M14 28a10 10 0 0 1 20 0" pathLength={1} />
      <path d="M24 9.5v4M10.9 14.9l2.8 2.8M37.1 14.9l-2.8 2.8" pathLength={1} />
      <path d="M5.5 28h37" pathLength={1} />
      <path d="M10 33.5c2.3-1.6 4.7-1.6 7 0s4.7 1.6 7 0 4.7-1.6 7 0 4.7 1.6 7 0" pathLength={1} />
      <path d="M17 39c2.3-1.6 4.7-1.6 7 0s4.7 1.6 7 0" pathLength={1} />
    </Icon>
  )
}

/** Corona de olivo: pack completo */
export function WreathIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Icon {...props}>
      {[undefined, "matrix(-1 0 0 1 48 0)"].map((transform, i) => (
        <g key={i} transform={transform}>
          {WREATH_HALF.map((d) => (
            <path key={d} d={d} pathLength={1} />
          ))}
        </g>
      ))}
    </Icon>
  )
}

/** Separador de papelería: hilo dorado con una rama de olivo en el centro */
export function OliveDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-accent ${className}`} aria-hidden="true">
      <span className="h-px w-20 bg-gradient-to-r from-transparent to-accent/70" />
      <OliveIcon className="h-11 w-11 rotate-[51deg]" />
      <span className="h-px w-20 bg-gradient-to-l from-transparent to-accent/70" />
    </div>
  )
}
