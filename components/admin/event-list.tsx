"use client"

import { useState } from "react"

import { EventPanel } from "@/components/admin/event-panel"
import { Button } from "@/components/ui/button"
import type { AdminEvent } from "@/lib/events"

/** Cambia cuando cambian los datos guardados: el panel vuelve a partir de ellos. */
const version = (event: AdminEvent) =>
  [event.id, event.category, event.venue, event.area, ...event.photos.map(({ id, visible }) => `${id}${visible}`)].join()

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

  return (
    <section aria-labelledby="eventos">
      <h2 id="eventos" className="font-serif text-2xl text-primary">Tus eventos</h2>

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
          Todavía no hay ninguno. Las 12 fotos que ya tenía la web no se gestionan desde este panel.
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
            />
          ))}
        </ul>
      )}
    </section>
  )
}
