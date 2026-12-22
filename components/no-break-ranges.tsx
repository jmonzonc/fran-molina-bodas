import { Fragment } from "react"

/** Evita que un rango ("4-6 semanas") se parta por el guion a final de línea. */
export function NoBreakRanges({ text }: { text: string }) {
  return text
    .split(/(\d+-\d+)/)
    .map((part, i) =>
      i % 2 === 1 ? <span key={i} className="whitespace-nowrap">{part}</span> : <Fragment key={i}>{part}</Fragment>,
    )
}
