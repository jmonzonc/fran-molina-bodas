"use client"

import { EventFields, type EventDraft } from "@/components/admin/event-fields"
import { eventName, type AdminEvent } from "@/lib/events"

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Evento de destino: uno que ya existe (id) o uno nuevo (id vacío y sus datos). */
export function EventPicker({
  id,
  events,
  eventId,
  onEventId,
  draft,
  onDraft,
}: {
  id: string
  events: AdminEvent[]
  eventId: string
  onEventId: (id: string) => void
  draft: EventDraft
  onDraft: (draft: EventDraft) => void
}) {
  const twin = events.find(
    (event) => event.category === draft.category && event.venue && same(event.venue, draft.venue) && same(event.area, draft.area),
  )

  return (
    <div className="space-y-5">
      {events.length > 0 && (
        <div className="space-y-2">
          <label htmlFor={id} className="block text-sm font-medium">Evento</label>
          <select
            id={id}
            value={eventId}
            onChange={(event) => onEventId(event.target.value)}
            className="h-11 w-full rounded-md border bg-card px-3 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:text-sm"
          >
            <option value="">Evento nuevo</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {eventName(event)} ({event.photos.length} {event.photos.length === 1 ? "foto" : "fotos"})
              </option>
            ))}
          </select>
        </div>
      )}
      {!eventId && <EventFields value={draft} onChange={onDraft} />}
      {!eventId && twin && (
        <p className="text-sm text-amber-800">
          Ya tienes {eventName(twin)}. Si es el mismo evento,{" "}
          <button type="button" className="font-medium underline underline-offset-4" onClick={() => onEventId(twin.id)}>
            añade ahí las fotos
          </button>
          .
        </p>
      )}
    </div>
  )
}
