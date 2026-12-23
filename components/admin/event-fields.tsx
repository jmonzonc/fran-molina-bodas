"use client"

import { useId } from "react"

import { Input } from "@/components/ui/input"
import type { Category } from "@/lib/portfolio-data"

const CATEGORIES: Category[] = ["Preboda", "Boda", "Postboda"]
const AREAS = ["Tarragona", "Barcelona", "Girona", "Lleida"]

export interface EventDraft {
  category: Category
  area: string
  venue: string
}

export const EMPTY_EVENT: EventDraft = { category: "Boda", area: "", venue: "" }

/** Tipo de sesión, finca o lugar y provincia: lo que da nombre al evento en la web. */
export function EventFields({ value, onChange }: { value: EventDraft; onChange: (value: EventDraft) => void }) {
  const id = useId()
  const isWedding = value.category === "Boda"

  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Tipo de sesión</legend>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((option) => (
            <label
              key={option}
              className="flex h-11 cursor-pointer items-center justify-center rounded-xl border bg-card text-sm font-medium transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
            >
              <input
                type="radio"
                name={`${id}-category`}
                value={option}
                checked={value.category === option}
                onChange={() => onChange({ ...value, category: option })}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor={`${id}-venue`} className="block text-sm font-medium">
            {isWedding ? "Nombre de la finca" : "Lugar"}
          </label>
          <Input
            id={`${id}-venue`} required minLength={2} maxLength={80} className="h-11"
            placeholder={isWedding ? "Can Riera de la Pineda" : "Bosque de la Marquesa"}
            value={value.venue} onChange={(event) => onChange({ ...value, venue: event.target.value })}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor={`${id}-area`} className="block text-sm font-medium">Provincia o ciudad</label>
          <Input
            id={`${id}-area`} list={`${id}-areas`} required minLength={2} maxLength={60} className="h-11"
            placeholder="Tarragona" value={value.area} onChange={(event) => onChange({ ...value, area: event.target.value })}
          />
          <datalist id={`${id}-areas`}>{AREAS.map((option) => <option key={option} value={option} />)}</datalist>
        </div>
      </div>
    </div>
  )
}
