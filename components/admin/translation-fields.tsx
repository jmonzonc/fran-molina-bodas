"use client"

import { useId } from "react"

import { Input } from "@/components/ui/input"
import type { Translations } from "@/lib/events"

const LANGUAGES = [
  { key: "ca", label: "en catalán" },
  { key: "en", label: "en inglés" },
] as const

/** Catalán e inglés de un texto. Lo que se deja vacío se traduce solo al guardar. */
export function TranslationFields({
  noun,
  value,
  onChange,
}: {
  noun: "Nombre" | "Texto"
  value: Translations
  onChange: (value: Translations) => void
}) {
  const id = useId()
  return (
    <div className="space-y-4">
      {LANGUAGES.map(({ key, label }) => (
        <div key={key} className="space-y-2 text-left">
          <label htmlFor={`${id}-${key}`} className="block text-sm font-medium">{noun} {label}</label>
          <Input
            id={`${id}-${key}`}
            lang={key}
            className="h-11"
            maxLength={200}
            placeholder="Se traduce solo al guardar"
            value={value[key]}
            onChange={(event) => onChange({ ...value, [key]: event.target.value })}
          />
        </div>
      ))}
    </div>
  )
}
