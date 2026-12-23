"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"

import { DeliveryPanel } from "@/components/admin/deliveries/delivery-panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api, postJson } from "@/lib/admin-api"
import { MAX_TOTAL_BYTES, type DeliverySummary } from "@/lib/deliveries"

export function DeliveryBoard() {
  const [deliveries, setDeliveries] = useState<DeliverySummary[] | null>(null)
  const [loadError, setLoadError] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [date, setDate] = useState("")
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState("")
  /** Entrega con una subida en marcha: mientras dura no se puede cerrar su panel. */
  const [uploadingId, setUploadingId] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoadError("")
    return api<{ deliveries: DeliverySummary[] }>("/api/admin/deliveries")
      .then((data) => setDeliveries(data.deliveries))
      .catch((error: Error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const free = MAX_TOTAL_BYTES - (deliveries ?? []).reduce((sum, { bytes }) => sum + bytes, 0)

  const create = async (event: FormEvent) => {
    event.preventDefault()
    setCreating(true)
    setCreateError("")
    try {
      const { id } = await postJson<{ id: string }>("/api/admin/deliveries", { title, event_date: date || null })
      await load()
      setOpenId(id)
      setTitle("")
      setDate("")
    } catch (error) {
      setCreateError((error as Error).message)
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <section aria-labelledby="nueva-entrega">
        <h1 id="nueva-entrega" className="font-serif text-3xl text-primary">Entregar una boda</h1>
        <p className="mt-2 max-w-prose text-muted-foreground">
          Sube las fotos y el vídeo, y comparte un enlace privado con la pareja y sus invitados. Se cierra solo en la fecha que elijas.
        </p>
        <form onSubmit={create} className="mt-8 rounded-2xl border bg-card p-4 sm:p-6">
          <div className="grid items-end gap-5 sm:grid-cols-[1fr_auto_auto]">
            <div className="space-y-2">
              <label htmlFor="entrega-nombres" className="block text-sm font-medium">Nombres de la pareja</label>
              <Input
                id="entrega-nombres" required minLength={2} maxLength={80} className="h-11" placeholder="Laura y David"
                value={title} onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="entrega-fecha" className="block text-sm font-medium">
                Fecha de la boda <span className="font-normal text-muted-foreground">(opcional)</span>
              </label>
              <Input id="entrega-fecha" type="date" className="h-11" value={date} onChange={(event) => setDate(event.target.value)} />
            </div>
            <Button type="submit" className="h-11" disabled={creating || uploadingId !== null}>
              {creating ? "Creando…" : "Crear entrega"}
            </Button>
          </div>
          {createError && <p role="alert" className="mt-4 text-sm text-red-700">{createError}</p>}
        </form>
      </section>

      <section aria-labelledby="entregas">
        <h2 id="entregas" className="font-serif text-2xl text-primary">Tus entregas</h2>
        {loadError && (
          <div role="alert" className="mt-4 space-y-3">
            <p className="text-red-700">{loadError}</p>
            <Button type="button" variant="outline" className="h-11" onClick={() => void load()}>Reintentar</Button>
          </div>
        )}
        {!deliveries ? (
          !loadError && <p className="mt-4 text-muted-foreground">Cargando…</p>
        ) : deliveries.length === 0 ? (
          <p className="mt-4 text-muted-foreground">Todavía no hay ninguna. Crea la primera con los nombres de la pareja.</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {deliveries.map((delivery) => (
              <DeliveryPanel
                key={delivery.id}
                delivery={delivery}
                free={free}
                open={openId === delivery.id}
                locked={uploadingId !== null}
                onOpen={(open) => setOpenId(open ? delivery.id : null)}
                onUploading={(active) => setUploadingId(active ? delivery.id : null)}
                onChanged={load}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
