"use client"

import { LayoutGroup, motion } from "framer-motion"

import { useI18n } from "@/components/i18n-provider"

const CATEGORIES = ["Todas", "Preboda", "Boda", "Postboda"] as const
export type FilterCategory = (typeof CATEGORIES)[number]

export function CategoryFilter({
  active,
  onChange,
}: {
  active: FilterCategory
  onChange: (category: FilterCategory) => void
}) {
  const { t } = useI18n()

  return (
    <LayoutGroup>
      <nav
        className="inline-flex flex-wrap justify-center gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-sm"
        aria-label={t.portfolio.filterAria}
      >
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            aria-pressed={active === category}
            className={`relative min-h-11 rounded-lg px-3.5 text-[13px] font-medium transition-colors duration-300 sm:px-5 sm:text-sm ${
              active === category ? "text-[#1a365d]" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {active === category && (
              <motion.span
                layoutId="filtro-activo"
                className="absolute inset-0 rounded-lg bg-accent shadow-sm"
                transition={{ type: "spring", duration: 0.5, bounce: 0 }}
              />
            )}
            <span className="relative">{t.portfolio.filters[category]}</span>
          </button>
        ))}
      </nav>
    </LayoutGroup>
  )
}
