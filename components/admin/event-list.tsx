"use client"

import { useEffect, useRef, useState } from "react"

import { EventPanel } from "@/components/admin/event-panel"
import { Button } from "@/components/ui/button"
import type { AdminEvent } from "@/lib/events"
import { fillFraming } from "@/lib/fill-framing"
import { fillSizes } from "@/lib/fill-sizes"

/** Cambia cuando cambian los datos guardados: el panel vuelve a partir de ellos. */
const version = (event: AdminEvent) => JSON.stringify(event)

export function EventList({
  events,
  error,
  onReload,
}: {
  events: AdminEvent[] | null
  error: string
  onReload: () => Promise<void>
}) {
  const [openId, setOpenId] = useState<string | null>(null)
  /** Vive aquí porque el panel se vuelve a montar al guardar. */
  const [warning, setWarning] = useState({ id: "", text: "" })

  const fillStarted = useRef(false)

  // Una vez por visita. No recarga la lista: se perderían los cambios sin guardar.
  useEffect(() => {
    if (!events || fillStarted.current) return
    fillStarted.current = true
    fillFraming(events).catch(() => undefined)
    fillSizes(events).catch(() => undefined)
  }, [events])

  return (
    <section aria-labelledby="eventos">
      <h2 id="eventos" className="font-serif text-2xl text-primary">Tus eventos</h2>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Salen en la web en este orden. En la portada se ve una foto de los seis primeros.
      </p>

      {error && (
        <div role="alert" className="mt-4 space-y-3">
          <p className="text-red-700">{error}</p>
          <Button type="button" variant="outline" className="h-11" onClick={() => void onReload()}>Reintentar</Button>
        </div>
      )}
      {!events ? (
        !error && <p className="mt-4 text-muted-foreground">Cargando…</p>
      ) : events.length === 0 ? (
        <p className="mt-4 text-muted-foreground">
          Todavía no hay ninguno. Sube las fotos del primero aquí arriba.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {events.map((event) => (
            <EventPanel
              key={version(event)}
              event={event}
              events={events}
              open={openId === event.id}
              onOpen={(open) => setOpenId(open ? event.id : null)}
              onChanged={onReload}
              warning={warning.id === event.id ? warning.text : ""}
              onWarning={(text) => setWarning({ id: event.id, text })}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
