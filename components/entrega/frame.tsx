import type { ReactNode } from "react"
import Link from "next/link"

import { BUSINESS_INFO, SOCIAL_LINKS, getWhatsAppLink } from "@/lib/config"
import { cta } from "@/lib/cta"

export function DeliveryHeader() {
  return (
    <header className="bg-background px-4 sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between py-4">
        <Link href="/" className="inline-flex min-h-11 items-center font-serif text-xl text-primary">{BUSINESS_INFO.shortName}</Link>
        <Link href="/portfolio" className="inline-flex min-h-11 items-center text-sm font-medium text-accent-ink underline-offset-4 hover:underline">
          Más bodas
        </Link>
      </div>
    </header>
  )
}

/** Aquí es donde los invitados conocen a Fran: una sola invitación, al final. */
export function DeliveryFooter() {
  return (
    <footer className="bg-primary px-4 py-16 text-white sm:px-6 lg:py-20">
      <div className="mx-auto max-w-4xl">
        <h2 className="font-serif text-h2 leading-heading">¿La próxima boda es la tuya?</h2>
        <p className="mt-4 max-w-prose text-body-lg text-white/85">
          Soy Fran, fotógrafo y videógrafo de bodas en Tarragona. Escríbeme la fecha y te digo si la tengo libre.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={getWhatsAppLink("Hola Fran, he visto tus fotos en la boda de unos amigos. ¿Tienes libre mi fecha?")}
            target="_blank" rel="noopener noreferrer" className={cta()}
          >
            Consultar mi fecha
          </a>
          <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={cta({ variant: "outlineDark" })}>Instagram</a>
        </div>
        <p className="mt-12 text-sm text-white/75">
          <Link href="/privacidad" className="inline-flex min-h-11 items-center underline underline-offset-4">Privacidad</Link>
        </p>
      </div>
    </footer>
  )
}

/** Pantalla de una sola idea: pedir el código, todavía no, o ya cerrada. */
export function DeliveryMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <DeliveryHeader />
      <main className="bg-background px-4 sm:px-6">
        <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col justify-center py-16">
          <h1 className="font-serif text-h2 leading-heading text-primary">{title}</h1>
          <div className="mt-5 text-body-lg text-muted-foreground">{children}</div>
        </div>
      </main>
      <DeliveryFooter />
    </>
  )
}
