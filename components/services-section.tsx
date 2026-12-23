"use client"

import { motion } from "framer-motion"
import { Check } from "lucide-react"

import { getWhatsAppLink } from "@/lib/config"
import { cta } from "@/lib/cta"
import { ROUTES } from "@/lib/i18n/config"
import { LOCATION_KEYS, LOCATION_LABELS } from "@/lib/location-links"
import { reveal } from "@/lib/motion"
import { useI18n } from "@/components/i18n-provider"
import { Container, Section } from "@/components/ui/container"
import { NoBreakRanges } from "@/components/no-break-ranges"
import { OliveDivider, OliveIcon, RingsIcon, SeaIcon, WreathIcon } from "@/components/wedding-icons"
import { Spotlight } from "@/components/spotlight"
import { TextLink } from "@/components/text-link"

const SERVICE_ICONS: Record<string, typeof RingsIcon> = {
  preboda: OliveIcon,
  "boda-completa": RingsIcon,
  postboda: SeaIcon,
}

/**
 * Cambios vs versión previa:
 * - Precio tachado y ahorro leen individualTotalLabel / savingsLabel:
 *   antes se mezclaba "€3.300" literal con toLocaleString("es-ES"), que no
 *   agrupa 4 dígitos → en pantalla salía "€3.300  €3800".
 * - Container/Section: el ancho pasa a ser el mismo del resto del sitio.
 *   Antes max-w-6xl aquí y max-w-4xl en el Pack, con el header a max-w-7xl.
 * - Gradient del Pack como inline style: Tailwind v4 + hex arbitrario en
 *   bg-gradient-* falla en iOS Safari (fondo transparente → texto invisible).
 */
export function ServicesSection() {
  const { t: dict, c, lang } = useI18n()
  const t = dict.services
  const PACK_COMPLETO = c.pack
  const SERVICES = c.services

  return (
    <Section
      id="servicios"
      rhythm="loose"
      className="bg-background"
      aria-label={t.sectionAria}
      itemScope
      itemType="https://schema.org/Service"
    >
      <Container width="content">
        <motion.div
          {...reveal()}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-14"
        >
          <p className="mb-5 text-xs uppercase tracking-eyebrow text-accent-ink">
            {t.eyebrow}
          </p>
          <h2
            className="mb-4 font-serif text-h2 leading-heading text-primary"
            itemProp="name"
          >
            {t.title}
          </h2>
          <p
            className="mx-auto max-w-[52ch] leading-relaxed text-muted-foreground"
            itemProp="description"
          >
            {t.intro}
          </p>
        </motion.div>

        {/* ─── PACK COMPLETO DESTACADO ─── */}
        <motion.article
          {...reveal()}
          className="relative mb-10 sm:mb-12"
          itemScope
          itemType="https://schema.org/Offer"
        >
          <div className="absolute -top-4 left-1/2 z-10 -translate-x-1/2">
            <span className="whitespace-nowrap rounded-full bg-accent px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#1a365d] shadow-lg sm:px-6 sm:text-sm">
              {t.mostChosen}
            </span>
          </div>

          <Spotlight
            style={{
              backgroundImage:
                "linear-gradient(to bottom right, #1a365d 0%, #0f2440 100%)",
            }}
            className="group sobre-oscuro grano invitacion overflow-hidden rounded-3xl border border-white/10 p-8 shadow-2xl transition-colors duration-700 hover:border-accent/30 sm:p-10 md:p-14"
          >
            <span className="invitacion-marco" aria-hidden="true" />
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
              <div>
                <div className="mb-5 flex items-center gap-4">
                  <div className="shrink-0">
                    <WreathIcon className="h-16 w-16 text-accent" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="font-serif text-2xl leading-tight text-white sm:text-3xl"
                      itemProp="name"
                    >
                      {PACK_COMPLETO.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-accent sm:text-sm">
                      {PACK_COMPLETO.subtitle}
                    </p>
                  </div>
                </div>

                <p className="mb-6 text-sm leading-relaxed text-white/80 sm:text-base">
                  {PACK_COMPLETO.description}
                </p>

                <div className="mb-6">
                  <div className="tabular flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span
                      className="font-serif text-4xl text-accent sm:text-5xl"
                      itemProp="price"
                    >
                      {PACK_COMPLETO.price}
                    </span>
                    <span className="text-base text-white/65 line-through sm:text-lg">
                      {PACK_COMPLETO.individualTotalLabel}
                    </span>
                  </div>
                  <meta itemProp="priceCurrency" content="EUR" />
                  <p className="mt-2 text-xs font-medium text-accent sm:text-sm">
                    {t.savingsVsSeparate(PACK_COMPLETO.savingsLabel)}
                  </p>
                </div>

                <a
                  href={getWhatsAppLink(PACK_COMPLETO.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cta({ size: "lg" })} w-full md:w-auto`}
                  aria-label={t.bookAria(PACK_COMPLETO.name)}
                >
                  {t.bookPack}
                </a>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6">
                <p className="mb-4 text-xs font-medium uppercase tracking-wider text-white sm:text-sm">
                  {t.packIncludes}
                </p>
                <ul className="space-y-3">
                  {PACK_COMPLETO.features.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm text-white/85 sm:text-base"
                    >
                      <Check
                        className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Spotlight>
        </motion.article>

        {/* ─── SEPARADOR ─── */}
        <div className="mb-10 text-center sm:mb-12">
          <OliveDivider className="mb-3" />
          <p className="text-xs uppercase tracking-eyebrow text-muted-foreground">{t.orIndividual}</p>
        </div>

        {/* ─── SERVICIOS INDIVIDUALES ─── */}
        <div className="grid grid-cols-1 gap-6 sm:gap-6 md:grid-cols-[1fr_1.45fr_1fr] lg:gap-8">
          {SERVICES.map((service, index) => {
            const Icon = SERVICE_ICONS[service.id] || RingsIcon

            return (
              <motion.article
                key={service.id}
                {...reveal(index * 0.08)}
                className="flex"
                itemScope
                itemType="https://schema.org/Offer"
              >
                <Spotlight className="group flex w-full flex-col rounded-3xl border border-border/60 bg-card p-6 shadow-lg transition-[transform,box-shadow,border-color] duration-500 ease-suave hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-2xl sm:p-8">
                  <div className="mb-5 flex justify-center sm:mb-6">
                    <div className="medallon h-24 w-24">
                      <Icon
                        className="h-14 w-14 text-accent-ink"
                      />
                    </div>
                  </div>

                  <h3
                    className="mb-1 text-center font-serif text-xl text-primary sm:text-2xl"
                    itemProp="name"
                  >
                    {service.name}
                  </h3>
                  {service.subtitle && (
                    <p className="mb-4 text-center text-xs text-muted-foreground sm:text-sm">
                      {service.subtitle}
                    </p>
                  )}

                  <ul
                    className="mb-6 flex-grow space-y-2.5 text-sm leading-relaxed text-card-foreground/80 sm:mb-8 sm:space-y-3 sm:text-base"
                    aria-label={t.featuresAria(service.name)}
                  >
                    {service.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        <span><NoBreakRanges text={feature} /></span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto">
                    <div className="mb-5 text-center sm:mb-6">
                      <div className="tabular flex flex-wrap items-baseline justify-center gap-x-2.5">
                        <span
                          className="font-serif text-3xl text-accent-ink"
                          itemProp="price"
                        >
                          <span className="mr-2 align-middle font-sans text-xs uppercase tracking-[0.18em] text-muted-foreground">{t.from}</span>
                          {service.price}
                        </span>
                        {service.individualTotalLabel && (
                          <span className="text-sm text-muted-foreground line-through">
                            {service.individualTotalLabel}
                          </span>
                        )}
                      </div>
                      <meta itemProp="priceCurrency" content="EUR" />
                      {service.savingsLabel && (
                        <p className="mt-1.5 text-xs font-medium text-accent-ink">
                          {t.saving(service.savingsLabel)}
                        </p>
                      )}
                    </div>

                    <a
                      href={getWhatsAppLink(service.whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${cta({ variant: "outline" })} w-full`}
                      aria-label={t.bookAria(service.name)}
                    >
                      {t.book}
                    </a>
                  </div>
                </Spotlight>
              </motion.article>
            )
          })}
        </div>

        <nav aria-label={t.detailAria} className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-1 text-sm sm:mt-12">
          <TextLink href={ROUTES[lang].services}>{t.detail}</TextLink>
          {LOCATION_KEYS.map((key) => (
            <TextLink key={key} href={ROUTES[lang][key]}>{LOCATION_LABELS[lang][key]}</TextLink>
          ))}
        </nav>
      </Container>
    </Section>
  )
}
