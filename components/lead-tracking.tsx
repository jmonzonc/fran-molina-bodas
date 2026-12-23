"use client"

import { useEffect } from "react"

import { trackLead } from "@/lib/track"

/**
 * Mide cualquier enlace de WhatsApp, teléfono o correo del sitio con un solo
 * listener. data-lead en el enlace da un nombre propio al origen.
 */
function methodFor(link: HTMLAnchorElement): string | null {
  if (link.dataset.lead) return link.dataset.lead
  if (link.hostname === "wa.me") return "whatsapp_link"
  if (link.protocol === "tel:") return "phone"
  if (link.protocol === "mailto:") return "email"
  return null
}

export function LeadTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null
      const method = link && methodFor(link)
      if (method) trackLead(method)
    }
    document.addEventListener("click", onClick, { capture: true })
    return () => document.removeEventListener("click", onClick, { capture: true })
  }, [])

  return null
}
