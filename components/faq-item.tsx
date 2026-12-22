import { Plus } from "lucide-react"

import { NoBreakRanges } from "@/components/no-break-ranges"

/**
 * Pregunta desplegable con <details> nativo: la respuesta está siempre en el
 * HTML servido. La altura se anima en globals.css (details.faq).
 */
export function FaqItem({
  question,
  answer,
  group,
  id,
}: {
  question: string
  answer: string
  group: string
  id?: string
}) {
  return (
    <details id={id} name={group} className="faq group py-2">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-md py-6 text-left font-medium text-foreground transition-colors duration-300 hover:text-primary group-open:text-primary [&::-webkit-details-marker]:hidden">
        <h3 className="text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-snug">{question}</h3>
        <Plus
          className="mt-1 h-5 w-5 shrink-0 text-accent-ink transition-transform duration-500 ease-suave group-open:rotate-45"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </summary>
      <p className="max-w-[68ch] pb-7 pr-10 leading-[1.65] text-muted-foreground"><NoBreakRanges text={answer} /></p>
    </details>
  )
}
