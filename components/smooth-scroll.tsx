"use client"

import { useEffect } from "react"
import Lenis from "lenis"

/**
 * Scroll suave global. Se desactiva con prefers-reduced-motion y en
 * dispositivos táctiles (el scroll nativo de iOS/Android ya es inercial
 * y Lenis añadiría latencia al gesto).
 *
 * Los enlaces a anclas (#obra, #precios…) se resuelven con lenis.scrollTo
 * para que respeten la cabecera fija.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const coarse = window.matchMedia("(pointer: coarse)").matches
    if (reduce || coarse) return

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 })
    let frame = 0

    const raf = (time: number) => {
      lenis.raf(time)
      frame = requestAnimationFrame(raf)
    }
    frame = requestAnimationFrame(raf)

    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"], a[href^="/#"]',
      )
      if (!anchor) return
      // "/#x" solo es un ancla local en la home; "#x" lo es en cualquier página.
      if (anchor.getAttribute("href")!.startsWith("/#") && window.location.pathname !== "/") return
      const id = anchor.getAttribute("href")!.replace(/^\/?#/, "")
      const target = id ? document.getElementById(id) : null
      if (!target) return
      event.preventDefault()
      lenis.scrollTo(target, { offset: id === "contacto" || id === "portfolio" ? 0 : -72, duration: 1.4 })
      history.replaceState(null, "", `#${id}`)
    }

    document.addEventListener("click", onClick, true)

    return () => {
      document.removeEventListener("click", onClick, true)
      cancelAnimationFrame(frame)
      lenis.destroy()
    }
  }, [])

  return null
}
