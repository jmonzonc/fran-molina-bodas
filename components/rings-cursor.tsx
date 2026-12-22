"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/** Donde se escribe o se elige una fecha manda el cursor del sistema. */
const NATIVE = "input, textarea, select, iframe"
const INTERACTIVE = "a, button, summary, label, [role=switch], [data-boton]"
const TARGET = `[data-alianzas], ${INTERACTIVE}`

type State = "libre" | "enlace" | "foto"

/**
 * Cursor de alianzas. Un punto marca la posición exacta y una alianza fina lo
 * acompaña; sobre enlaces se abre, y sobre las fotos (data-alianzas) llega la
 * segunda alianza y se entrelazan, con el texto de data-alianzas si lo hay.
 * Manda el elemento más cercano: un botón dentro de un hero es un enlace. Mismo listener para el brillo de los botones.
 *
 * Solo con ratón y sin contraste reforzado. El cursor del sistema se oculta con
 * el primer movimiento, nunca antes. /admin conserva el suyo.
 */
export function RingsCursor() {
  const enabled = !usePathname().startsWith("/admin")
  const rootRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const ringsRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const dot = dotRef.current
    const rings = ringsRef.current
    const label = labelRef.current
    if (!enabled || !root || !dot || !rings || !label) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-contrast: more), (forced-colors: active)").matches) return

    const html = document.documentElement
    const follow = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.24
    let raf = 0
    let x = 0
    let y = 0
    let ringX = 0
    let ringY = 0

    // Como popover se dibuja en la capa superior, también sobre la galería abierta.
    const raise = () => {
      if (!("showPopover" in root)) return
      if (root.matches(":popover-open")) root.hidePopover()
      root.showPopover()
    }

    const tick = () => {
      ringX += (x - ringX) * follow
      ringY += (y - ringY) * follow
      const settled = Math.abs(x - ringX) < 0.1 && Math.abs(y - ringY) < 0.1
      if (settled) {
        ringX = x
        ringY = y
      }
      rings.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      raf = settled ? 0 : requestAnimationFrame(tick)
    }

    const hide = () => {
      delete root.dataset.estado
      delete root.dataset.pulsado
    }

    const read = (el: Element | null) => {
      if (!el || el.closest(NATIVE)) return hide()
      const target = el.closest(TARGET)
      const text = target?.getAttribute("data-alianzas") ?? null
      const state: State = text !== null ? "foto" : target ? "enlace" : "libre"
      // Sin texto se deja el anterior: así se desvanece en vez de saltar.
      if (text) label.textContent = text
      root.toggleAttribute("data-texto", Boolean(text))
      if (!root.dataset.estado) {
        ringX = x
        ringY = y
      }
      root.dataset.estado = state
      root.toggleAttribute("data-oscuro", el.closest(".sobre-oscuro, img") !== null)
      root.toggleAttribute("data-oro", el.closest(".luz, [data-boton]") !== null)
    }
    const readUnderPointer = () => {
      if (root.dataset.estado) read(document.elementFromPoint(x, y))
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return hide()
      x = e.clientX
      y = e.clientY
      html.dataset.cursorAlianzas = ""
      const el = e.target instanceof Element ? e.target : null
      read(el)
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (!raf) raf = requestAnimationFrame(tick)

      const lit = el?.closest<HTMLElement>(".luz")
      if (lit) {
        const box = lit.getBoundingClientRect()
        lit.style.setProperty("--lx", `${x - box.left}px`)
        lit.style.setProperty("--ly", `${y - box.top}px`)
      }
    }
    const onDown = () => root.setAttribute("data-pulsado", "")
    const onUp = () => root.removeAttribute("data-pulsado")
    const onClick = () => requestAnimationFrame(readUnderPointer)

    raise()
    const dialogs = new MutationObserver((changes) => {
      if (!changes.some((c) => c.target instanceof HTMLDialogElement)) return
      raise()
      requestAnimationFrame(readUnderPointer)
    })
    dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] })

    window.addEventListener("pointermove", onMove, { passive: true })
    // Al entrar en un iframe (vídeo) ya no llegan más pointermove
    window.addEventListener("pointerover", onMove, { passive: true })
    window.addEventListener("scroll", readUnderPointer, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointercancel", onUp, { passive: true })
    window.addEventListener("click", onClick)
    html.addEventListener("pointerleave", hide)

    return () => {
      delete html.dataset.cursorAlianzas
      hide()
      cancelAnimationFrame(raf)
      dialogs.disconnect()
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerover", onMove)
      window.removeEventListener("scroll", readUnderPointer)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      window.removeEventListener("click", onClick)
      html.removeEventListener("pointerleave", hide)
    }
  }, [enabled])

  if (!enabled) return null

  const ring = <circle cx="48" cy="30" r="17" />
  const casing = <circle className="alianza-canto" cx="48" cy="30" r="17" />

  return (
    <div ref={rootRef} popover="manual" className="cursor-alianzas" aria-hidden="true">
      <div ref={ringsRef} className="cursor-alianzas-anillos">
        <svg viewBox="0 0 96 60" fill="none">
          <defs>
            <linearGradient id="alianza-oro" gradientUnits="userSpaceOnUse" x1="33" y1="12" x2="63" y2="48">
              <stop offset="0" className="oro-1" />
              <stop offset="0.45" className="oro-2" />
              <stop offset="0.62" className="oro-3" />
              <stop offset="1" className="oro-2" />
            </linearGradient>
            <clipPath id="alianza-cruce">
              <rect x="0" y="0" width="96" height="31" />
            </clipPath>
            <clipPath id="alianza-arriba">
              <rect x="0" y="0" width="96" height="30" />
            </clipPath>
            <clipPath id="alianza-abajo">
              <rect x="0" y="30" width="96" height="30" />
            </clipPath>
          </defs>
          <g stroke="url(#alianza-oro)">
            {/* Canto en dos mitades que no se solapan: es translúcido y doble se oscurecería */}
            <g className="alianza-a">
              <g clipPath="url(#alianza-abajo)">{casing}</g>
              {ring}
            </g>
            <g className="alianza-b">
              {casing}
              {ring}
            </g>
            {/* La primera vuelve a pasar por encima en el cruce superior: quedan entrelazadas */}
            <g className="alianza-a alianza-cruce">
              <g clipPath="url(#alianza-arriba)">{casing}</g>
              <g clipPath="url(#alianza-cruce)">{ring}</g>
            </g>
          </g>
        </svg>
        <span ref={labelRef} className="cursor-alianzas-texto"></span>
      </div>
      <span ref={dotRef} className="cursor-alianzas-punto" />
    </div>
  )
}
