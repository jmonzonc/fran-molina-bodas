"use client"

import { useEffect, useRef } from "react"

/** Tiempo que el puntero lleva dentro antes de "clavar" el foco. */
const LOCK_MS = 260

/**
 * Cursor de enfoque. Sobre los elementos con data-visor
 * el puntero pasa a ser el recuadro de autofoco de una cámara: busca (blanco),
 * clava (dorado) y se cierra al disparar. En el resto de la web se mantiene el
 * cursor del sistema. Solo con ratón; en táctil no se monta nada.
 *
 * También mueve la luz de los botones (.luz) con el mismo listener.
 */
export function ViewfinderCursor({ enlargeLabel }: { enlargeLabel: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const frame = frameRef.current
    if (!root || !frame) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

    const follow = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.2
    const html = document.documentElement
    html.dataset.cursorVisor = ""

    let target: HTMLElement | null = null
    let raf = 0
    let lock = 0
    let x = 0
    let y = 0
    let fx = 0
    let fy = 0

    // El punto va pegado al ratón; el recuadro lo sigue con un leve retardo.
    const tick = () => {
      fx += (x - fx) * follow
      fy += (y - fy) * follow
      const settled = Math.abs(x - fx) < 0.1 && Math.abs(y - fy) < 0.1
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`
      frame.style.translate = settled ? "0 0" : `${fx - x}px ${fy - y}px`
      raf = settled ? 0 : requestAnimationFrame(tick)
    }

    const setTarget = (next: HTMLElement | null) => {
      if (next === target) return
      target = next
      clearTimeout(lock)
      delete root.dataset.foco
      delete root.dataset.disparo
      if (!next) {
        delete root.dataset.activo
        return
      }
      if (root.dataset.activo === undefined) {
        fx = x
        fy = y
      }
      root.dataset.activo = ""
      lock = window.setTimeout(() => (root.dataset.foco = ""), LOCK_MS)
    }

    const closest = (el: Element | null) => el?.closest<HTMLElement>("[data-visor]") ?? null

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        setTarget(null)
        return
      }
      x = e.clientX
      y = e.clientY
      const el = e.target instanceof Element ? e.target : null
      setTarget(closest(el))
      if (target && !raf) raf = requestAnimationFrame(tick)

      const lit = el?.closest<HTMLElement>(".luz")
      if (lit) {
        const box = lit.getBoundingClientRect()
        lit.style.setProperty("--lx", `${x - box.left}px`)
        lit.style.setProperty("--ly", `${y - box.top}px`)
      }
    }
    // Al hacer scroll el ratón no se mueve, pero lo que tiene debajo sí.
    const onScroll = () => {
      if (target) setTarget(closest(document.elementFromPoint(x, y)))
    }
    const onDown = () => {
      if (target) root.dataset.disparo = ""
    }
    const onUp = () => delete root.dataset.disparo
    const onLeave = () => setTarget(null)
    // Un clic puede abrir la galería justo debajo del puntero.
    const onClick = () => requestAnimationFrame(() => setTarget(closest(document.elementFromPoint(x, y))))

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("click", onClick)
    html.addEventListener("pointerleave", onLeave)

    return () => {
      delete html.dataset.cursorVisor
      cancelAnimationFrame(raf)
      clearTimeout(lock)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("click", onClick)
      html.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div ref={rootRef} className="cursor-visor" aria-hidden="true">
      <div ref={frameRef}>
        <div className="visor cursor-visor-marco" />
      </div>
      <span className="cursor-visor-punto" />
      <span className="cursor-visor-texto">{enlargeLabel}</span>
    </div>
  )
}
