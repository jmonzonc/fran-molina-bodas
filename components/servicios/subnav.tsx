"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"

export interface SubnavItem {
  id: string
  label: string
}

/**
 * Índice fijo de la página de servicios: se queda pegado bajo el menú y
 * marca en dorado el servicio que se está leyendo.
 */
export function ServiciosSubnav({ items, label }: { items: SubnavItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: "-40% 0px -55% 0px" },
    )
    items.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [items])

  return (
    <nav
      aria-label={label}
      className="sticky top-0 z-40 border-b border-white/10 bg-[#111827]/90 backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:justify-center sm:px-6">
        {items.map((item) => {
          const isActive = active === item.id
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "true" : undefined}
                className={`relative block rounded-xl px-4 py-2 text-sm transition-colors duration-300 ${
                  isActive ? "text-[#1a365d]" : "text-white/70 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="subnav-activo"
                    className="absolute inset-0 rounded-xl bg-[#d4a574]"
                    transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
                  />
                )}
                <span className="relative font-medium">{item.label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
