import type { Metadata } from "next"

import { BUSINESS_INFO, PACK_COMPLETO, SITE_URL } from "@/lib/config"
import { languageAlternates } from "@/lib/i18n/config"
import { ServicesPage } from "@/components/pages/services-page"

export const metadata: Metadata = {
  title: "Servicios de Fotografía y Vídeo de Bodas | Fran Momarch — Tarragona",
  description:
    "Servicios de fotografía y vídeo de bodas en Tarragona: preboda, boda completa, same day edit y postboda. Descubre cómo trabajamos.",
  alternates: {
    canonical: `${SITE_URL}/servicios`,
    languages: languageAlternates("services", SITE_URL),
  },
  openGraph: {
    title: "Servicios de Fotografía y Vídeo de Bodas | Fran Momarch — Tarragona",
    description: `Preboda, boda completa, same day edit y postboda. Conoce nuestro proceso y cada servicio en detalle. Pack completo desde ${PACK_COMPLETO.price}.`,
    url: `${SITE_URL}/servicios`,
    type: "website",
    locale: "es_ES",
    siteName: BUSINESS_INFO.name,
    images: [
      {
        url: `${SITE_URL}/images/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Servicios de fotografía de bodas — Fran Momarch",
      },
    ],
  },
}


export default function Page() {
  return <ServicesPage lang="es" />
}
