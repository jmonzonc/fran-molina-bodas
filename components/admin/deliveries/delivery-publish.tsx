"use client"

import { useId, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api, postJson } from "@/lib/admin-api"
import { DAYS_OPTIONS, deliveryState, formatDay, formatTime, type DeliverySummary } from "@/lib/deliveries"

const DAY = 86_400_000

/** Martes, miércoles y jueves. */
const isQuietDay = (date: Date) => [2, 3, 4].includes(date.getDay())

const toInput = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)

/** El próximo martes, miércoles o jueves a las 10:00. */
function nextQuietMorning(): Date {
  const date = new Date()
  date.setHours(10, 0, 0, 0)
  do date.setDate(date.getDate() + 1)
  while (!isQuietDay(date))
  return date
}

const optionClass =
  "flex min-h-11 cursor-pointer items-center justify-center rounded-xl border bg-card px-4 text-sm font-medium transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"

export function DeliveryPublish({
  delivery,
  disabled,
  onChanged,
}: {
  delivery: DeliverySummary
  disabled: boolean
  onChanged: () => Promise<void>
}) {
  const id = useId()
  const state = deliveryState(delivery)
  const [days, setDays] = useState(delivery.days)
  const [scheduled, setScheduled] = useState(state === "scheduled")
  const [at, setAt] = useState(() => toInput(state === "scheduled" ? new Date(delivery.published_at as string) : nextQuietMorning()))
  const [consent, setConsent] = useState(delivery.consent_at !== null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const start = state === "open" ? new Date(delivery.published_at as string) : scheduled && at ? new Date(at) : new Date()
  const end = new Date(start.getTime() + days * DAY).toISOString()
  const empty = delivery.photos + delivery.videos === 0
  const blocker = empty ? "Sube antes las fotos o el vídeo." : delivery.unzipped > 0 ? "Prepara antes los ZIP." : ""

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    setError("")
    try {
      await action()
      await onChanged()
    } catch (cause) {
      setError((cause as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const publish = (event: FormEvent) => {
    event.preventDefault()
    return run(() =>
      postJson("/api/admin/deliveries/publish", {
        id: delivery.id,
        days,
        at: state !== "open" && scheduled ? new Date(at).toISOString() : null,
        consent,
      }),
    )
  }

  const options = [...new Set([...DAYS_OPTIONS, delivery.days])].sort((a, b) => a - b)

  return (
    <form onSubmit={publish} className="space-y-6">
      {state !== "open" && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Cuándo se abre</legend>
          <div className="flex flex-wrap gap-2">
            {[false, true].map((value) => (
              <label key={String(value)} className={optionClass}>
                <input type="radio" name={`${id}-cuando`} className="sr-only" checked={scheduled === value} onChange={() => setScheduled(value)} />
                {value ? "En una fecha" : "Ahora"}
              </label>
            ))}
            {scheduled && (
              <Input
                type="datetime-local" required aria-label="Día y hora" className="h-11 w-auto"
                min={toInput(new Date())} value={at} onChange={(event) => setAt(event.target.value)}
              />
            )}
          </div>
          {!isQuietDay(start) && (
            <p className="mt-3 max-w-prose text-sm text-amber-800">
              Los días de fútbol algunas operadoras bloquean parte de Cloudflare, donde se guardan los archivos. De martes a jueves hay menos riesgo.
            </p>
          )}
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Cuánto tiempo estará abierta</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => (
            <label key={option} className={optionClass}>
              <input type="radio" name={`${id}-dias`} className="sr-only" checked={days === option} onChange={() => setDays(option)} />
              {option} días
            </label>
          ))}
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted-foreground">
          {Number.isNaN(start.getTime()) ? "" : `Se cierra el ${formatDay(end)} a las ${formatTime(end)}. `}
          Después se borran los archivos de la web: guarda siempre tus originales.
        </p>
      </fieldset>

      {!delivery.consent_at && (
        <label className="flex max-w-prose cursor-pointer items-start gap-3 text-sm">
          <input
            type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-primary"
          />
          La pareja me ha autorizado por escrito a compartir estas fotos y vídeos con sus invitados.
        </label>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" className="h-11" disabled={disabled || busy || blocker !== ""}>
          {busy ? "Guardando…" : state !== "draft" ? "Guardar fechas" : scheduled ? "Programar" : "Publicar ahora"}
        </Button>
        {state !== "draft" && (
          <Button
            type="button" variant="outline" className="h-11" disabled={disabled || busy}
            onClick={() => void run(() => api(`/api/admin/deliveries/publish?id=${delivery.id}`, { method: "DELETE" }))}
          >
            {state === "open" ? "Dejar de compartir" : "Cancelar la fecha"}
          </Button>
        )}
        {blocker && <p className="text-sm text-muted-foreground">{blocker}</p>}
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  )
}
