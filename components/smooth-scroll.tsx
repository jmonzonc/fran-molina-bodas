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
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]')
      if (!anchor || anchor.dataset.salto !== undefined) return
      // Solo anclas de la página actual: "#x" en cualquiera, "/ca#x" en la home catalana…
      if (anchor.origin !== window.location.origin || anchor.pathname !== window.location.pathname) return
      const id = decodeURIComponent(anchor.hash.slice(1))
      const target = id ? document.getElementById(id) : null
      if (!target) return
      event.preventDefault()
      // Al bajar el menú se esconde y la sección queda a ras; al subir reaparece (80 px).
      // Lenis ya descuenta scroll-margin y scroll-padding.
      const goesUp = target.getBoundingClientRect().top < 0
      lenis.scrollTo(target, { offset: goesUp ? -80 : 0, duration: 1.4 })
      target.setAttribute("tabindex", "-1")
      target.style.outline = "none"
      target.focus({ preventScroll: true })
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
