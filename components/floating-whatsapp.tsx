"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle } from "lucide-react"

import { getWhatsAppLink } from "@/lib/config"
import { useI18n } from "@/components/i18n-provider"

/**
 * Acceso a WhatsApp siempre a mano en móvil: aparece tras el hero y se
 * retira cuando el formulario de contacto está en pantalla (ahí ya está
 * la acción). En escritorio no se muestra: el botón Reservar del menú
 * cumple esa función. En /admin taparía los botones del panel.
 */
export function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false)
  const { t, c } = useI18n()
  const pathname = usePathname()

  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      setVisible(false)
      return
    }
    let pastHero = false
    let contactInView = false
    const update = () => setVisible(pastHero && !contactInView)

    const onScroll = () => {
      pastHero = window.scrollY > window.innerHeight * 0.8
      update()
    }
    const contact = document.getElementById("contacto")
    const observer = contact
      ? new IntersectionObserver(([entry]) => {
          contactInView = entry.isIntersecting
          update()
        })
      : null
    if (contact && observer) observer.observe(contact)

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      observer?.disconnect()
    }
  }, [pathname])

  return (
    <a
      href={getWhatsAppLink(c.whatsapp.general)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.floating.aria}
      tabIndex={visible ? 0 : -1}
      data-lead="whatsapp_float"
      className={`fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-[#1a365d] shadow-[0_12px_30px_-8px_rgba(0,0,0,0.45)] transition-[transform,opacity] duration-500 ease-suave active:scale-95 md:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
    </a>
  )
}
