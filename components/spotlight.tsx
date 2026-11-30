"use client"

import type { ComponentProps } from "react"

/**
 * Halo dorado que sigue al puntero dentro de una tarjeta. Solo escribe dos
 * variables CSS (--mx/--my); el dibujo es un ::before en CSS (.spotlight).
 */
export function Spotlight({ className = "", children, ...rest }: ComponentProps<"div">) {
  return (
    <div
      {...rest}
      className={`spotlight ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
      }}
    >
      {children}
    </div>
  )
}
