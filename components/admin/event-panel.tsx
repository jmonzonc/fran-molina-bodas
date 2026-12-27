"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { ArrowDown, ArrowUp, Check, ChevronDown, EyeOff, MoreHorizontal, Star } from "lucide-react"

import { ConfirmDelete } from "@/components/admin/confirm-delete"
import { EventFields, EMPTY_EVENT } from "@/components/admin/event-fields"
import { EventPicker } from "@/components/admin/event-picker"
import { FramingDialog } from "@/components/admin/framing-dialog"
import { NO_TRANSLATIONS, TranslationFields, afterEdit } from "@/components/admin/translation-fields"
import { PortfolioImage } from "@/components/portfolio/portfolio-image"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { api, postJson, sendJson } from "@/lib/admin-api"
import { MAX_VISIBLE, eventName, spread, type AdminEvent, type AdminPhoto, type Translations } from "@/lib/events"

type Mode = "show" | "pick" | "edit"

const UNTRANSLATED =
  "Guardado, pero el traductor automático no ha respondido. Escribe tú el catalán y el inglés, o vuelve a guardar más tarde."

const SHARED = "Las que usan también las páginas de servicios o de zona seguirán en ellas. "

/** Lo que admite la API en cada llamada. */
const MAX_PER_CALL = 100

const chunks = <T,>(items: T[]) =>
  Array.from({ length: Math.ceil(items.length / MAX_PER_CALL) }, (_, i) => items.slice(i * MAX_PER_CALL, (i + 1) * MAX_PER_CALL))

const plural = (n: number) => (n === 1 ? "1 foto" : `${n} fotos`)

function Tile({
  photo,
  index,
  pressed,
  moving,
  isCover,
  disabled,
  onToggle,
  menu,
}: {
  photo: AdminPhoto
  index: number
  pressed: boolean
  moving: boolean
  isCover: boolean
  disabled: boolean
  onToggle: () => void
  menu: ReactNode
}) {
  const state = moving ? (pressed ? "Elegida" : "") : pressed ? "En la web" : "Oculta"
  return (
    <li className="relative">
      <button
        type="button"
        aria-pressed={pressed}
        aria-label={`Foto ${index + 1}${photo.caption ? `, ${photo.caption}` : ""}`}
        disabled={disabled}
        onClick={onToggle}
        className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 bg-muted outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring ${
          pressed ? "border-primary" : "border-transparent"
        }`}
      >
        <PortfolioImage
          photo={{ id: photo.id, image: photo.url, resized: photo.resized, alt: "" }}
          fill
          sizes="256px"
          className={`object-cover transition-[filter,opacity] duration-200 ${pressed || moving ? "" : "opacity-45 grayscale"}`}
        />
        {state && (
          <span
            className={`absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium ${
              pressed ? "bg-primary text-primary-foreground" : "bg-white/90 text-foreground"
            }`}
          >
            {pressed ? <Check className="size-3" aria-hidden="true" /> : <EyeOff className="size-3" aria-hidden="true" />}
            {state}
          </span>
        )}
      </button>
      {isCover && (
        <span className="pointer-events-none absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-accent px-1.5 py-0.5 text-xs font-medium text-primary">
          <Star className="size-3 fill-current" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Portada</span>
        </span>
      )}
      {menu}
    </li>
  )
}

export function EventPanel({
  event,
  events,
  open,
  onOpen,
  onChanged,
  warning,
  onWarning,
}: {
  event: AdminEvent
  events: AdminEvent[]
  open: boolean
  onOpen: (open: boolean) => void
  /** Vuelve a leer los eventos del servidor. */
  onChanged: () => Promise<void>
  warning: string
  onWarning: (text: string) => void
}) {
  const saved = event.photos.filter((photo) => photo.visible).map((photo) => photo.id)
  const cover = event.photos.find((photo) => photo.id === event.cover_id && photo.visible) ?? event.photos.find((photo) => photo.visible)

  const [mode, setMode] = useState<Mode>("show")
  const [shown, setShown] = useState(() => new Set(saved))
  const [picked, setPicked] = useState(() => new Set<string>())
  const [details, setDetails] = useState({ category: event.category, area: event.area, venue: event.venue ?? "", description: event.description ?? "", ...event.translations })
  const [targetId, setTargetId] = useState("")
  const [target, setTarget] = useState({ ...EMPTY_EVENT, category: event.category, area: event.area })
  const [toDelete, setToDelete] = useState<AdminPhoto[] | null>(null)
  const [deletingEvent, setDeletingEvent] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const [captioned, setCaptioned] = useState<{ photo: AdminPhoto; text: string; translations: Translations } | null>(null)
  const [framed, setFramed] = useState<AdminPhoto | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")

  const dirty = shown.size !== saved.length || saved.some((id) => !shown.has(id))
  const moving = mode === "pick"
  const pickedPhotos = event.photos.filter(({ id }) => picked.has(id))
  const hidden = event.photos.filter(({ id }) => !shown.has(id))
  const others = events.filter(({ id }) => id !== event.id)
  const panelId = `evento-${event.id}`
  const position = events.findIndex(({ id }) => id === event.id)

  const run = async (action: () => Promise<{ translated?: boolean }>) => {
    setBusy(true)
    setNotice("")
    onWarning("")
    try {
      if ((await action()).translated === false) onWarning(UNTRANSLATED)
      await onChanged()
      return true
    } catch (error) {
      setNotice((error as Error).message)
      return false
    } finally {
      setBusy(false)
    }
  }

  const toggle = (id: string) => {
    setNotice("")
    if (!moving && !shown.has(id) && shown.size >= MAX_VISIBLE) {
      setNotice(`Ya hay ${MAX_VISIBLE} fotos en la web. Oculta una para poner esta.`)
      return
    }
    const update = moving ? setPicked : setShown
    update((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })
  }

  const closeMove = () => {
    setMoveOpen(false)
    setNotice("")
    // Abierto desde el menú de una foto, no hay selección que conservar.
    if (!moving) setPicked(new Set())
  }

  const selectAll = () => {
    setNotice("")
    if (moving) return setPicked(new Set(event.photos.map(({ id }) => id)))
    const chosen = spread(hidden.length, MAX_VISIBLE - shown.size)
    setShown(new Set([...shown, ...hidden.filter((_, index) => chosen.has(index)).map(({ id }) => id)]))
  }

  const selectNone = () => {
    setNotice("")
    if (moving) setPicked(new Set())
    else setShown(new Set())
  }

  const changeMode = (next: Mode) => {
    setMode(mode === next ? "show" : next)
    setPicked(new Set())
    setNotice("")
  }

  const reorder = (delta: number) => {
    const ids = events.map(({ id }) => id)
    ids.splice(position + delta, 0, ...ids.splice(position, 1))
    return run(() => sendJson("PUT", "/api/admin/events", { ids }))
  }

  const saveCaption = async (submit: FormEvent) => {
    submit.preventDefault()
    if (!captioned) return
    const { photo, text, translations } = captioned
    const change = { id: photo.id, caption: text, ...(text.trim() ? translations : NO_TRANSLATIONS) }
    if (await run(() => sendJson("PATCH", "/api/admin/photos", change))) setCaptioned(null)
  }

  const saveShown = () => run(() => sendJson("PUT", "/api/admin/events/visible", { id: event.id, photoIds: [...shown] }))

  const saveDetails = async (submit: FormEvent) => {
    submit.preventDefault()
    if (await run(() => sendJson("PATCH", "/api/admin/events", { id: event.id, ...details }))) setMode("show")
  }

  const move = (submit: FormEvent) => {
    submit.preventDefault()
    return run(async () => {
      const created = targetId ? null : await postJson<{ id: string; translated: boolean }>("/api/admin/events", target)
      const to = created?.id ?? targetId
      for (const photos of chunks(pickedPhotos)) {
        await postJson("/api/admin/photos/move", { from: event.id, to, photoIds: photos.map(({ id }) => id) })
      }
      return { translated: created?.translated }
    })
  }

  const deletePicked = async (photos: AdminPhoto[]) => {
    const done = await run(async () => {
      for (const batch of chunks(photos)) {
        await sendJson("DELETE", "/api/admin/photos", { event_id: event.id, ids: batch.map(({ id }) => id) })
      }
      return {}
    })
    if (done) setToDelete(null)
  }

  const deleteEvent = async () => {
    if (await run(() => api(`/api/admin/events?id=${event.id}`, { method: "DELETE" }))) setDeletingEvent(false)
  }

  return (
    <li className="rounded-2xl border bg-card">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onOpen(!open)}
          className="flex w-full items-center gap-4 rounded-2xl p-3 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-4"
        >
          <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-20">
            {cover && <PortfolioImage photo={{ id: cover.id, image: cover.url, resized: cover.resized, alt: "" }} fill sizes="256px" className="object-cover" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block break-words font-serif text-lg leading-snug text-primary">{eventName(event)}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {event.venue && `${event.area} · `}
              {saved.length === 0
                ? `Ninguna en la web, ${event.photos.length} ${event.photos.length === 1 ? "guardada" : "guardadas"}`
                : `${saved.length} de ${plural(event.photos.length)} en la web`}
            </span>
            {!event.venue && (
              <span className="mt-1 block text-sm text-amber-800">
                Falta el nombre {event.category === "Boda" ? "de la finca" : "del lugar"}
              </span>
            )}
            {!event.description && <span className="mt-1 block text-sm text-amber-800">Falta la frase que lo describe</span>}
          </span>
          <ChevronDown className={`size-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </h3>

      {open && (
        <div id={panelId} className="border-t p-3 sm:p-4">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant={mode === "edit" ? "default" : "outline"} className="h-11" disabled={busy || dirty} onClick={() => changeMode("edit")}>
              Cambiar nombre y frase
            </Button>
            <Button type="button" variant={moving ? "default" : "outline"} className="h-11" disabled={busy || dirty} onClick={() => changeMode("pick")}>
              Elegir varias fotos
            </Button>
            <span className="flex gap-2">
              <Button type="button" variant="outline" className="h-11" disabled={busy || dirty || position === 0} onClick={() => void reorder(-1)}>
                <ArrowUp aria-hidden="true" />
                Subir
              </Button>
              <Button type="button" variant="outline" className="h-11" disabled={busy || dirty || position === events.length - 1} onClick={() => void reorder(1)}>
                <ArrowDown aria-hidden="true" />
                Bajar
              </Button>
            </span>
            <Button
              type="button"
              variant="outline"
              className="h-11 text-red-700 hover:text-red-800"
              disabled={busy || dirty}
              onClick={() => { setNotice(""); setDeletingEvent(true) }}
            >
              Eliminar evento
            </Button>
          </div>

          {mode === "edit" && (
            <form onSubmit={saveDetails} className="mt-4 space-y-5 rounded-xl bg-muted/50 p-4">
              <EventFields value={details} saved={event.translations} onChange={setDetails} />
              <Button type="submit" className="h-11" disabled={busy}>{busy ? "Guardando…" : "Guardar"}</Button>
            </form>
          )}

          <p className="mt-4 text-sm text-muted-foreground">
            {moving
              ? "Toca las fotos que quieras pasar a otro evento o borrar."
              : `Toca una foto para enseñarla u ocultarla. En la web caben ${MAX_VISIBLE}; las ocultas siguen guardadas aquí.`}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={busy || (moving ? picked.size === event.photos.length : hidden.length === 0 || shown.size >= MAX_VISIBLE)}
              onClick={selectAll}
            >
              {moving ? "Seleccionar todas" : event.photos.length > MAX_VISIBLE ? `Completar hasta ${MAX_VISIBLE}` : "Mostrar todas"}
            </Button>
            <Button type="button" variant="outline" className="h-11" disabled={busy || (moving ? picked : shown).size === 0} onClick={selectNone}>
              {moving ? "Quitar selección" : "Ocultar todas"}
            </Button>
          </div>

          <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
            {event.photos.map((photo, index) => (
              <Tile
                key={photo.id}
                photo={photo}
                index={index}
                pressed={(moving ? picked : shown).has(photo.id)}
                moving={moving}
                isCover={photo.id === cover?.id}
                disabled={busy}
                onToggle={() => toggle(photo.id)}
                menu={
                  !moving && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          disabled={busy}
                          aria-label={`Más opciones de la foto ${index + 1}`}
                          className="absolute right-0 top-0 flex size-11 items-start justify-end p-1.5 outline-none [&>span]:focus-visible:ring-[3px] [&>span]:focus-visible:ring-ring"
                        >
                          <span className="flex size-7 items-center justify-center rounded-md bg-white/90 text-foreground">
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </span>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem className="min-h-11" asChild>
                          <a href={photo.url} target="_blank" rel="noopener noreferrer">Ver en grande</a>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="min-h-11"
                          disabled={dirty}
                          onSelect={() => setCaptioned({ photo, text: photo.caption ?? "", translations: photo.translations })}
                        >
                          {photo.caption ? "Cambiar texto" : "Poner texto"}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="min-h-11" disabled={dirty} onSelect={() => { setNotice(""); setFramed(photo) }}>
                          Ajustar encuadre
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="min-h-11"
                          disabled={dirty}
                          onSelect={() => { setNotice(""); setPicked(new Set([photo.id])); setMoveOpen(true) }}
                        >
                          Pasar a otro evento
                        </DropdownMenuItem>
                        {photo.visible && photo.id !== cover?.id && (
                          <DropdownMenuItem
                            className="min-h-11"
                            disabled={dirty}
                            onSelect={() => void run(() => sendJson("PATCH", "/api/admin/events", { id: event.id, cover_id: photo.id }))}
                          >
                            Usar como portada
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="min-h-11 text-red-700" disabled={dirty} onSelect={() => setToDelete([photo])}>
                          Borrar foto
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )
                }
              />
            ))}
          </ul>

          {moving && (
            <div className="sticky bottom-3 z-10 mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-card p-3 shadow-lg">
              <p role="status" className="min-w-0 flex-1 basis-32 text-sm">
                {picked.size === 0 ? "Ninguna elegida" : picked.size === 1 ? "1 foto elegida" : `${picked.size} fotos elegidas`}
              </p>
              <span className="flex flex-wrap gap-2">
                <Button type="button" className="h-11" disabled={busy || picked.size === 0} onClick={() => { setNotice(""); setMoveOpen(true) }}>
                  Pasar a otro evento
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 text-red-700 hover:text-red-800"
                  disabled={busy || picked.size === 0}
                  onClick={() => { setNotice(""); setToDelete(pickedPhotos) }}
                >
                  Borrar
                </Button>
              </span>
            </div>
          )}

          {!moving && (dirty || notice || warning) && (
            <div className="sticky bottom-3 z-10 mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border bg-card p-3 shadow-lg">
              <p role="status" className="min-w-0 flex-1 basis-48 text-sm">
                {notice || (dirty ? `${shown.size} de ${MAX_VISIBLE} elegidas. Sin guardar.` : warning)}
              </p>
              {dirty && (
                <span className="flex gap-2">
                  <Button type="button" variant="ghost" className="h-11" disabled={busy} onClick={() => { setShown(new Set(saved)); setNotice("") }}>
                    Descartar
                  </Button>
                  <Button type="button" className="h-11" disabled={busy} onClick={saveShown}>
                    {busy ? "Guardando…" : "Guardar"}
                  </Button>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <AlertDialog open={captioned !== null} onOpenChange={(isOpen) => !isOpen && setCaptioned(null)}>
        <AlertDialogContent>
          <form onSubmit={saveCaption} className="space-y-4">
            <AlertDialogHeader>
              <AlertDialogTitle>Texto de la foto</AlertDialogTitle>
              <AlertDialogDescription>Sale en la web y ayuda a Google a entender la foto. Escríbelo en castellano: el catalán y el inglés se traducen solos y puedes corregirlos.</AlertDialogDescription>
            </AlertDialogHeader>
            <Input
              aria-label="Texto de la foto"
              lang="es"
              className="h-11"
              maxLength={140}
              placeholder="Los novios bailando al atardecer"
              value={captioned?.text ?? ""}
              onChange={(change) =>
                setCaptioned((current) =>
                  current && {
                    ...current,
                    text: change.target.value,
                    translations: afterEdit(current.translations, current.photo.translations),
                  },
                )
              }
            />
            {captioned?.text.trim() && (
              <TranslationFields
                noun="Texto"
                value={captioned.translations}
                onChange={(translations) => setCaptioned((current) => current && { ...current, translations })}
              />
            )}
            {notice && <p role="alert" className="text-sm text-red-700">{notice}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel type="button" className="h-11">Cancelar</AlertDialogCancel>
              <Button type="submit" className="h-11" disabled={busy}>{busy ? "Guardando…" : "Guardar texto"}</Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={moveOpen} onOpenChange={(isOpen) => !isOpen && !busy && closeMove()}>
        <AlertDialogContent className="max-h-[90svh] overflow-y-auto">
          <form onSubmit={move} className="space-y-5">
            <AlertDialogHeader>
              <AlertDialogTitle>Pasar {plural(picked.size)} a otro evento</AlertDialogTitle>
              <AlertDialogDescription>Elige uno que ya tengas o crea uno nuevo.</AlertDialogDescription>
            </AlertDialogHeader>
            <EventPicker
              id={`${panelId}-destino`}
              events={others}
              eventId={targetId}
              onEventId={setTargetId}
              draft={target}
              onDraft={setTarget}
            />
            {notice && <p role="alert" className="text-sm text-red-700">{notice}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel type="button" className="h-11" disabled={busy}>Cancelar</AlertDialogCancel>
              <Button type="submit" className="h-11" disabled={busy}>{busy ? "Pasando…" : `Pasar ${plural(picked.size)}`}</Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      {framed && (
        <FramingDialog
          photo={framed}
          busy={busy}
          error={notice}
          onSave={async (framing) => {
            const change = { photos: [{ id: framed.id, framing }], automatic: false }
            if (await run(() => sendJson("PUT", "/api/admin/photos/framing", change))) setFramed(null)
          }}
          onClose={() => { setFramed(null); setNotice("") }}
        />
      )}

      {toDelete && (
        <ConfirmDelete
          title={toDelete.length === 1 ? "¿Borrar esta foto?" : `¿Borrar ${plural(toDelete.length)}?`}
          action={toDelete.length === 1 ? "Borrar foto" : `Borrar ${plural(toDelete.length)}`}
          typed={toDelete.length > 1}
          busy={busy}
          error={notice}
          onConfirm={() => void deletePicked(toDelete)}
          onClose={() => { setToDelete(null); setNotice("") }}
        >
          {toDelete.length === event.photos.length
            ? "Son todas las fotos del evento, así que el evento también desaparecerá. No se puede deshacer. "
            : "No se puede deshacer. "}
          {toDelete.some(({ shared }) => shared) && SHARED}
          Si solo quieres que no salgan en el portfolio, ocúltalas.
        </ConfirmDelete>
      )}

      {deletingEvent && (
        <ConfirmDelete
          title={`¿Eliminar «${eventName(event)}»?`}
          action="Eliminar evento"
          typed
          busy={busy}
          error={notice}
          onConfirm={() => void deleteEvent()}
          onClose={() => { setDeletingEvent(false); setNotice("") }}
        >
          Se borran el evento y sus {event.photos.length === 1 ? "única foto" : plural(event.photos.length)}, también las ocultas, y su página deja de
          existir. No se puede deshacer. {event.photos.some(({ shared }) => shared) && SHARED}
          Si solo quieres quitarlo de la web, oculta todas sus fotos.
        </ConfirmDelete>
      )}
    </li>
  )
}
