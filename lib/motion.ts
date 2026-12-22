import type { MotionProps } from "framer-motion"

export const EASE_SUAVE = [0.23, 1, 0.32, 1] as const

/** Entrada única para los bloques de sección. */
export function reveal(delay = 0): MotionProps {
  return {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -8% 0px" },
    transition: { duration: 0.7, ease: EASE_SUAVE, delay },
  }
}
