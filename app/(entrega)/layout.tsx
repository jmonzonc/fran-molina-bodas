import type { Metadata } from "next"

import { FONT_VARIABLES } from "@/app/_shell/fonts"
import { rootViewport } from "@/app/_shell/root-shell"
import { BUSINESS_INFO, SITE_URL } from "@/lib/config"
import "../globals.css"

export const viewport = rootViewport

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `Entrega privada | ${BUSINESS_INFO.shortName}`,
  description: "Fotos y vídeo de una boda, para la pareja y sus invitados.",
  robots: { index: false, follow: false, noarchive: true, googleBot: { index: false, follow: false } },
  // El enlace privado no viaja a otras webs al salir de la página.
  referrer: "no-referrer",
  openGraph: {
    type: "website",
    siteName: BUSINESS_INFO.name,
    title: "Ya están las fotos de la boda",
    description: `Entra para verlas y descargarlas. Fotografía y vídeo de ${BUSINESS_INFO.shortName}.`,
    images: [{ url: "/og-fotografo-bodas-tarragona.jpg", width: 1200, height: 630 }],
  },
}

/** Documento propio, sin analítica ni menú: es un espacio privado y no deja cookies que consentir. */
export default function DeliveryLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={FONT_VARIABLES}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
