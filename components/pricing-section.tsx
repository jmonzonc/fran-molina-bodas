"use client"

import { motion } from "framer-motion"
import { Camera, Check, Minus, Video } from "lucide-react"

import { PRICING_DATA } from "@/lib/config"
import { reveal } from "@/lib/motion"
import { useI18n } from "@/components/i18n-provider"
import { RingsIcon } from "@/components/wedding-icons"
import { Container, Section } from "@/components/ui/container"

/**
 * Cambios vs versión previa:
 *
 * - Formato de precio: `toLocaleString("es-ES")` imprimía "3800" sin
 *   separador (es-ES usa minimumGroupingDigits: 2) junto a "€3.000"
 *   hardcodeado. Ahora se leen las etiquetas ya formateadas del config.
 * - Columna "Ahorro": PRICING_DATA incorpora individualTotalLabel y
 *   savingsLabel en los paquetes (Boda Completa y Pack Completo).
 * - Fila del Pack Completo destacada, no solo Boda Completa.
 * - Ancho: max-w-4xl (896 px) era el segundo hueco lateral más grande de
 *   la home. Pasa a `content` (1200 px), alineado con el resto.
 * - `.tabular` en la columna de precios: sin cifras tabulares los importes
 *   bailan verticalmente al tener distinto número de dígitos.
 */

/** Filas destacadas: los dos paquetes (índices estables de PRICING_DATA). */
const HIGHLIGHTED = new Set(
  PRICING_DATA.flatMap((row, i) => (row.individualTotalLabel ? [i] : [])),
)

export function PricingSection() {
  const { t: dict, c } = useI18n()
  const t = dict.pricing

  return (
    <Section
      id="precios"
      rhythm="loose"
      className="bg-lino"
      aria-label={t.sectionAria}
    >
      <Container width="content">
        <motion.header
          {...reveal()}
          className="mx-auto mb-10 max-w-3xl text-center sm:mb-12"
        >
          <h2 className="mb-3 font-serif text-h2 leading-heading text-primary sm:mb-4">
            {t.title}
          </h2>
          <p className="mx-auto max-w-[52ch] leading-relaxed text-muted-foreground">
            {t.intro}
          </p>
        </motion.header>

        <motion.div
          {...reveal()}
          className="invitacion rounded-3xl bg-card p-3.5 shadow-xl"
        >
          <span className="invitacion-marco" aria-hidden="true" />
          <div className="overflow-x-auto rounded-xl">
            <table
              className="w-full"
              aria-label={t.tableAria}
            >
              <thead className="border-b border-border bg-card">
                <tr>
                  <th
                    className="px-4 py-4 text-left text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground sm:px-6"
                    scope="col"
                  >
                    {t.colService}
                  </th>
                  <th
                    className="hidden px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground sm:table-cell"
                    scope="col"
                  >
                    {t.colPhoto}
                  </th>
                  <th
                    className="hidden px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground sm:table-cell"
                    scope="col"
                  >
                    {t.colVideo}
                  </th>
                  <th
                    className="px-4 py-4 text-right text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground sm:px-6"
                    scope="col"
                  >
                    {t.colFrom}
                  </th>
                </tr>
              </thead>
              <tbody>
                {c.pricing.map((row, i) => {
                  const isHighlighted = HIGHLIGHTED.has(i)

                  return (
                    <tr
                      key={row.service}
                      className={`border-b border-border transition-colors duration-300 last:border-0 ${
                        isHighlighted
                          ? "bg-accent/5 hover:bg-accent/10"
                          : "hover:bg-accent/5"
                      }`}
                    >
                      <td className="px-4 py-5 align-top sm:px-6">
                        <div className="flex items-start gap-2">
                          {isHighlighted && (
                            <RingsIcon
                              className="-ml-1 -mt-0.5 h-7 w-7 shrink-0 text-accent-ink"
                              strokeWidth={1.8}
                            />
                          )}
                          <div className="min-w-0">
                            <span
                              className={`text-sm font-medium sm:text-base ${
                                isHighlighted ? "text-accent-ink" : "text-foreground"
                              }`}
                            >
                              {row.service}
                            </span>

                            <div className="mt-1.5 flex gap-2 sm:hidden">
                              {row.photography && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-2 py-0.5 text-[11px] font-medium text-accent-ink">
                                  <Camera
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  {t.photo}
                                </span>
                              )}
                              {row.video && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-2 py-0.5 text-[11px] font-medium text-accent-ink">
                                  <Video
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  {t.video}
                                </span>
                              )}
                            </div>

                            <p className="mt-1 text-xs leading-snug text-muted-foreground">
                              {row.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="hidden px-6 py-5 text-center align-top sm:table-cell">
                        {row.photography ? (
                          <Check
                            className="mx-auto h-5 w-5 text-accent-ink"
                            aria-label={t.included}
                          />
                        ) : (
                          <Minus
                            className="mx-auto h-5 w-5 text-muted-foreground/50"
                            aria-label={t.notIncluded}
                          />
                        )}
                      </td>

                      <td className="hidden px-6 py-5 text-center align-top sm:table-cell">
                        {row.video ? (
                          <Check
                            className="mx-auto h-5 w-5 text-accent-ink"
                            aria-label={t.included}
                          />
                        ) : (
                          <Minus
                            className="mx-auto h-5 w-5 text-muted-foreground/50"
                            aria-label={t.notIncluded}
                          />
                        )}
                      </td>

                      <td className="tabular whitespace-nowrap px-4 py-5 text-right align-top sm:px-6">
                        <div className="flex flex-col items-end">
                          <span className="font-serif text-lg text-accent-ink sm:text-xl">
                            {row.price}
                          </span>
                          {row.individualTotalLabel && (
                            <span className="text-xs text-muted-foreground line-through">
                              {row.individualTotalLabel}
                            </span>
                          )}
                          {row.savingsLabel && (
                            <span className="mt-0.5 text-[11px] font-medium text-accent-ink">
                              −{row.savingsLabel}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border bg-card px-4 py-4 sm:px-6">
            <p className="text-center text-xs italic leading-relaxed text-muted-foreground sm:text-sm">
              {t.note}
            </p>
            <p className="mt-1 text-center text-xs italic leading-relaxed text-muted-foreground sm:text-sm">
              {t.album}
            </p>
          </div>
        </motion.div>

      </Container>
    </Section>
  )
}
