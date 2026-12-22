import type { Locale } from "@/lib/i18n/config"
import { getDict } from "@/lib/i18n/dictionaries"
import { getContent } from "@/lib/i18n/content"
import { FaqItem } from "@/components/faq-item"
import { TextLink } from "@/components/text-link"
import { Container, Section } from "@/components/ui/container"

/**
 * Cambios vs versión previa:
 *
 * 1. Server Component. Radix Accordion desmontaba el contenido cerrado, así
 *    que las respuestas NO existían en el HTML servido: invisibles para
 *    crawlers de IA (ChatGPT, Perplexity, Gemini), que no ejecutan React.
 *    `<details>` nativo mantiene el texto siempre en el DOM.
 * 2. Cero JavaScript en la sección. Menos bundle, mejor INP.
 * 3. Animación de apertura en CSS (ver FaqItem y globals.css).
 * 4. Layout en dos columnas: recupera el ancho muerto de max-w-3xl.
 * 5. Textos y precios interpolados desde lib/faqs.ts (fuente única).
 *
 * El JSON-LD FAQPage lo emite cada página que pinta la sección (lib/schema.ts).
 */
export function FaqSection({ lang }: { lang: Locale }) {
  const t = getDict(lang).faq
  const FAQS = getContent(lang).faqs

  return (
    <Section
      id="preguntas-frecuentes"
      rhythm="loose"
      className="bg-background"
      aria-label={t.sectionAria}
    >
      <Container width="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <header className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="mb-5 text-xs uppercase tracking-eyebrow text-accent-ink">
                {t.eyebrow}
              </p>
              <h2 className="mb-6 font-serif text-h2 leading-heading text-primary">
                {t.title}
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-[42ch]">
                {t.intro}
              </p>
              <TextLink href="#contacto" className="mt-6">
                {t.missing}
              </TextLink>
            </div>
          </header>

          <div className="lg:col-span-7 lg:col-start-6 divide-y divide-border">
            {FAQS.map((faq) => (
              <FaqItem key={faq.id} id={faq.id} group="faq" question={faq.question} answer={faq.answer} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
