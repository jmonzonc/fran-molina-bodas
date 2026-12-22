"use client"

import { useRef, useState } from "react"
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion"

import { Container, Section } from "@/components/ui/container"
import { useI18n } from "@/components/i18n-provider"

const STEP_IDS = ["reunion", "preboda", "boda", "entrega"] as const

export function ProcessSection() {
  const { t: dict } = useI18n()
  const t = dict.process
  const STEPS = t.steps.map((step, i) => ({
    ...step,
    id: STEP_IDS[i],
    label: String(i + 1).padStart(2, "0"),
  }))
  const reduceMotion = useReducedMotion()
  const listRef = useRef<HTMLOListElement>(null)
  const [reached, setReached] = useState(0)
  // La línea dorada se llena al ritmo de la lectura de los pasos.
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 70%", "end 55%"],
  })
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })

  return (
    <Section
      id="proceso"
      rhythm="loose"
      className="bg-gradient-to-b from-secondary/15 to-transparent"
      aria-label={t.sectionAria}
    >
      <Container width="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Columna editorial fija */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <p className="text-accent-ink text-xs uppercase tracking-[0.22em] mb-5">
                {t.eyebrow}
              </p>
              <h2 className="font-serif text-primary text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] text-balance mb-6">
                {t.title}
              </h2>
              <p className="text-muted-foreground text-[clamp(1rem,1.1vw,1.125rem)] leading-relaxed max-w-[42ch]">
                {t.intro}
              </p>

              <a
                href="#contacto"
                className="mt-10 inline-flex items-center gap-2 text-accent-ink font-medium underline underline-offset-[6px] decoration-accent/30 hover:decoration-accent transition-colors"
              >
                {t.cta}
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {/* Columna de pasos */}
          <ol ref={listRef} className="lg:col-span-7 lg:col-start-6 relative">
            <span
              className="absolute left-[27px] top-4 bottom-4 w-px bg-border hidden sm:block"
              aria-hidden="true"
            />
            <motion.span
              className="absolute left-[27px] top-4 bottom-4 hidden w-px origin-top bg-accent sm:block"
              style={{ scaleY: reduceMotion ? 1 : fill }}
              aria-hidden="true"
            />

            {STEPS.map((step, index) => (
              <motion.li
                key={step.id}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -40% 0px" }}
                onViewportEnter={() => setReached((r) => Math.max(r, index + 1))}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                className={`group relative flex gap-6 sm:gap-8 pb-12 last:pb-0 ${index < reached ? "is-reached" : ""}`}
              >
                <span
                  className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-background font-serif text-accent-ink text-lg transition-colors duration-500 group-[.is-reached]:border-accent group-[.is-reached]:bg-accent group-[.is-reached]:text-[#1a365d]"
                  aria-hidden="true"
                >
                  {step.label}
                </span>

                <div className="pt-2">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-3">
                    <h3 className="font-serif text-primary text-[clamp(1.35rem,2vw,1.75rem)] leading-tight">
                      {step.title}
                    </h3>
                    <span className="text-muted-foreground/70 text-xs uppercase tracking-[0.14em]">
                      {step.meta}
                    </span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed max-w-[58ch]">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  )
}
