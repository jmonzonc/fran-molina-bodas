import type { Metadata } from "next"
import Link from "next/link"

import { BUSINESS_INFO } from "@/lib/config"
import { ROUTES } from "@/lib/i18n/config"
import { FloatingWhatsApp } from "@/components/floating-whatsapp"
import { I18nProvider } from "@/components/i18n-provider"
import { FONT_VARIABLES } from "./_shell/fonts"
import "./globals.css"

export const metadata: Metadata = {
  title: `Página no encontrada | ${BUSINESS_INFO.shortName}`,
  robots: { index: false, follow: true },
}

const OPTIONS = [
  { lang: "es", text: "Esta página no existe o ha cambiado de dirección.", home: "Ir al inicio", services: "Ver servicios y precios" },
  { lang: "ca", text: "Aquesta pàgina no existeix o ha canviat d'adreça.", home: "Anar a l'inici", services: "Veure serveis i preus" },
  { lang: "en", text: "This page does not exist or has moved.", home: "Go to the home page", services: "See services and prices" },
] as const

/** 404 única: con un root layout por idioma, Next no puede usar not-found.tsx. */
export default function GlobalNotFound() {
  return (
    <html lang="es" className={FONT_VARIABLES}>
      <body className="font-sans antialiased">
        <main>
          {/* El fondo va aquí: globals.css fija el de main */}
          <div className="flex min-h-svh flex-col items-center justify-center gap-10 bg-[#111827] px-6 py-16 text-center text-white">
          <div>
            <p className="font-serif text-xl text-[#d4a574]">{BUSINESS_INFO.shortName}</p>
            <h1 className="mt-4 font-serif text-4xl text-balance sm:text-5xl">Página no encontrada</h1>
          </div>
          {OPTIONS.map((o) => (
            <section key={o.lang} lang={o.lang}>
              <p className="text-white/75">{o.text}</p>
              <p className="mt-2 flex flex-wrap justify-center gap-x-6">
                <Link href={ROUTES[o.lang].home} className="inline-flex min-h-11 items-center text-[#d4a574] underline underline-offset-4">{o.home}</Link>
                <Link href={ROUTES[o.lang].services} className="inline-flex min-h-11 items-center text-[#d4a574] underline underline-offset-4">{o.services}</Link>
              </p>
            </section>
          ))}
          </div>
        </main>
        <I18nProvider lang="es">
          <FloatingWhatsApp />
        </I18nProvider>
      </body>
    </html>
  )
}
