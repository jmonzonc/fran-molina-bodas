import type { Metadata } from "next"

import { BUSINESS_INFO, SITE_URL } from "@/lib/config"
import { OG_LOCALE, ROUTES, languageAlternates } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { ServicesPage } from "@/components/pages/services-page"

const t = getDict("ca").meta
const url = `${SITE_URL}${ROUTES.ca.services}`

export const metadata: Metadata = {
  title: { absolute: t.servicesTitle },
  description: t.servicesDescription,
  alternates: { canonical: url, languages: languageAlternates("services", SITE_URL) },
  openGraph: {
    title: t.servicesTitle,
    description: t.servicesDescription,
    url,
    type: "website",
    locale: OG_LOCALE.ca,
    siteName: BUSINESS_INFO.name,
    images: [{ url: `${SITE_URL}/og-fotografo-bodas-tarragona.jpg`, width: 1200, height: 630, alt: t.servicesTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: t.servicesTitle,
    description: t.servicesDescription,
    images: [`${SITE_URL}/og-fotografo-bodas-tarragona.jpg`],
  },
}

export default function Page() {
  return <ServicesPage lang="ca" />
}
