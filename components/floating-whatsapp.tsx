"use client"

import { usePathname } from "next/navigation"

import { getWhatsAppLink } from "@/lib/config"
import { useI18n } from "@/components/i18n-provider"
import { WhatsAppIcon } from "@/components/whatsapp-icon"

/**
 * Acceso a WhatsApp siempre a la vista: en cualquier página y punto del
 * scroll, en móvil y en escritorio, y sirve sin JavaScript.
 * - Va por encima del menú móvil desplegado (z-50).
 * - Sube lo que mida el aviso de cookies (--aviso-alto) mientras esté abierto;
 *   desde lg el aviso va centrado y no llega a la esquina.
 * - El visor de fotos es un <dialog> modal y lo tapa todo: lleva su propio enlace.
 * En /admin no sale: taparía los botones del panel.
 */
export function FloatingWhatsApp() {
  const { t, c } = useI18n()
  const pathname = usePathname()

  if (pathname?.startsWith("/admin")) return null

  return (
    <a
      href={getWhatsAppLink(c.whatsapp.general)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.floating.aria}
      data-lead="whatsapp_float"
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] right-5 z-[55] flex h-14 w-14 translate-y-[calc(1.5rem-var(--aviso-alto,1.5rem))] items-center justify-center rounded-full bg-accent text-[#1a365d] shadow-[0_12px_30px_-8px_rgba(0,0,0,0.45)] transition-[translate,scale,background-color] duration-500 ease-suave hover:bg-[#dcb287] active:scale-95 lg:bottom-8 lg:right-8 lg:translate-y-0 print:hidden"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  )
}
