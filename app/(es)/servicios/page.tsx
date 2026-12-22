import type { Metadata } from "next"

import { BUSINESS_INFO, PACK_COMPLETO, SITE_URL } from "@/lib/config"
import { languageAlternates } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { ServicesPage } from "@/components/pages/services-page"

const t = getDict("es").meta

export const metadata: Metadata = {
  title: { absolute: t.servicesTitle },
  description: t.servicesDescription,
  alternates: {
    canonical: `${SITE_URL}/servicios`,
    languages: languageAlternates("services", SITE_URL),
  },
  openGraph: {
    title: t.servicesTitle,
    description: `Preboda, boda completa, same day edit y postboda. Conoce nuestro proceso y cada servicio en detalle. Pack completo desde ${PACK_COMPLETO.price}.`,
    url: `${SITE_URL}/servicios`,
    type: "website",
    locale: "es_ES",
    siteName: BUSINESS_INFO.name,
    images: [
      {
        url: `${SITE_URL}/og-fotografo-bodas-tarragona.jpg`,
        width: 1200,
        height: 630,
        alt: "Servicios de fotografía de bodas — Fran Momarch",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: t.servicesTitle,
    description: t.servicesDescription,
    images: [`${SITE_URL}/og-fotografo-bodas-tarragona.jpg`],
  },
}

export default function Page() {
  return <ServicesPage lang="es" />
}
