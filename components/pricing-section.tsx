"use client"

import { motion } from "framer-motion"
import { Camera, Check, Minus, Star, Video } from "lucide-react"

import { PRICING_DATA } from "@/lib/config"
import { useI18n } from "@/components/i18n-provider"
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
      className="bg-gradient-to-r from-primary/5 to-secondary/10"
      aria-label={t.sectionAria}
    >
      <Container width="content">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-10 max-w-[46ch] text-center sm:mb-12"
        >
          <h2 className="mb-3 font-serif text-[clamp(1.875rem,1.5rem+1.9vw,3.25rem)] leading-[1.08] text-balance text-primary sm:mb-4">
            {t.title}
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            {t.intro}
          </p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="overflow-hidden rounded-3xl bg-card shadow-2xl"
        >
          <div className="overflow-x-auto">
            <table
              className="w-full"
              aria-label={t.tableAria}
            >
              <thead className="bg-accent/10">
                <tr>
                  <th
                    className="px-4 py-4 text-left text-sm font-medium text-primary sm:px-6 sm:text-base"
                    scope="col"
                  >
                    {t.colService}
                  </th>
                  <th
                    className="hidden px-6 py-4 text-center font-medium text-primary sm:table-cell"
                    scope="col"
                  >
                    {t.colPhoto}
                  </th>
                  <th
                    className="hidden px-6 py-4 text-center font-medium text-primary sm:table-cell"
                    scope="col"
                  >
                    {t.colVideo}
                  </th>
                  <th
                    className="px-4 py-4 text-right text-sm font-medium text-primary sm:px-6 sm:text-base"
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
                      className={`border-b border-border transition-colors last:border-0 ${
                        isHighlighted
                          ? "bg-accent/5 hover:bg-accent/10"
                          : "hover:bg-accent/5"
                      }`}
                    >
                      <td className="px-4 py-4 align-top sm:px-6">
                        <div className="flex items-start gap-2">
                          {isHighlighted && (
                            <Star
                              className="mt-1 h-4 w-4 shrink-0 fill-accent text-accent"
                              aria-hidden="true"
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
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                  <Camera
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  {t.photo}
                                </span>
                              )}
                              {row.video && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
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

                      <td className="hidden px-6 py-4 text-center align-top sm:table-cell">
                        {row.photography ? (
                          <Check
                            className="mx-auto h-5 w-5 text-emerald-600"
                            aria-label={t.included}
                          />
                        ) : (
                          <Minus
                            className="mx-auto h-5 w-5 text-muted-foreground/40"
                            aria-label={t.notIncluded}
                          />
                        )}
                      </td>

                      <td className="hidden px-6 py-4 text-center align-top sm:table-cell">
                        {row.video ? (
                          <Check
                            className="mx-auto h-5 w-5 text-emerald-600"
                            aria-label={t.included}
                          />
                        ) : (
                          <Minus
                            className="mx-auto h-5 w-5 text-muted-foreground/40"
                            aria-label={t.notIncluded}
                          />
                        )}
                      </td>

                      <td className="tabular whitespace-nowrap px-4 py-4 text-right align-top sm:px-6">
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-semibold text-accent-ink sm:text-base">
                            {row.price}
                          </span>
                          {row.individualTotalLabel && (
                            <span className="text-xs text-muted-foreground/60 line-through">
                              {row.individualTotalLabel}
                            </span>
                          )}
                          {row.savingsLabel && (
                            <span className="mt-0.5 text-[11px] font-medium text-emerald-700">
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

          <div className="border-t border-border bg-muted/30 px-4 py-4 sm:px-6">
            <p className="text-center text-xs italic leading-relaxed text-muted-foreground sm:text-sm">
              {t.note}
            </p>
          </div>
        </motion.div>

      </Container>
    </Section>
  )
}
