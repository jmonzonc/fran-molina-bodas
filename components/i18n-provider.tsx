"use client"

import { createContext, useContext, type ReactNode } from "react"
import { MotionConfig } from "framer-motion"

import type { Locale } from "@/lib/i18n/config"
import { getDict, type Dict } from "@/lib/i18n/dictionaries"
import { getContent, type Content } from "@/lib/i18n/content"

const LocaleContext = createContext<Locale>("es")

/** Solo viaja el código de idioma; los textos se importan en cliente. */
export function I18nProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  return (
    <LocaleContext.Provider value={lang}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LocaleContext.Provider>
  )
}

export function useI18n(): { lang: Locale; t: Dict; c: Content } {
  const lang = useContext(LocaleContext)
  return { lang, t: getDict(lang), c: getContent(lang) }
}
