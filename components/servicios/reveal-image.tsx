"use client"

import Image from "next/image"
import { motion, useReducedMotion } from "framer-motion"

import { EASE_SUAVE } from "@/lib/motion"

/**
 * Foto de capítulo: se descubre de abajo arriba (clip-path) mientras la
 * imagen se aclara como tras un velo. Una sola vez, al entrar.
 */
export function RevealImage({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string
  alt: string
  className?: string
  priority?: boolean
}) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className={`group relative overflow-hidden rounded-2xl shadow-2xl ${className}`}
      initial={reduce ? false : { clipPath: "inset(18% 0% 0% 0% round 1rem)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1rem)" }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 1.1, ease: [0.65, 0, 0.15, 1] }}
    >
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { scale: 1.06, filter: "blur(8px)" }}
        whileInView={{ scale: 1, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 1.6, ease: EASE_SUAVE }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          quality={85}
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.02]"
        />
      </motion.div>
      <span className="hilo" aria-hidden="true" />
    </motion.div>
  )
}
