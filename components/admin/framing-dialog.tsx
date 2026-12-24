"use client"

import { useState, type MouseEvent } from "react"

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
import type { AdminPhoto } from "@/lib/events"
import { framingStyle, type Framing } from "@/lib/framing"
import { panelImage } from "@/lib/panel-image"

/** Huecos extremos de la web: el ancho y el alto. */
const SAMPLES = [
  { name: "Hueco ancho", box: "aspect-[3/1] w-full" },
  { name: "Hueco alto", box: "aspect-[2/3] w-20" },
]
const STEP = 0.02
const MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
}
const inside = (value: number) => Math.min(1, Math.max(0, value))

/** Elegir a mano el punto de la foto que no debe quedar cortado. */
export function FramingDialog({
  photo,
  busy,
  error,
  onSave,
  onClose,
}: {
  photo: AdminPhoto
  busy: boolean
  error: string
  onSave: (framing: Framing) => void
  onClose: () => void
}) {
  const [framing, setFraming] = useState<Framing | null>(photo.framing)
  const src = panelImage(photo.url)

  const pick = (event: MouseEvent<HTMLButtonElement>) => {
    // Con el teclado, el clic no trae posición.
    if (event.detail === 0) return
    const box = event.currentTarget.getBoundingClientRect()
    const { clientX, clientY } = event
    setFraming((current) => current && {
      ...current,
      x: inside((clientX - box.left) / box.width),
      y: inside((clientY - box.top) / box.height),
    })
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <AlertDialogContent className="max-h-[90svh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Ajustar encuadre</AlertDialogTitle>
          <AlertDialogDescription>
            Toca lo que no debe quedar cortado, normalmente entre las dos caras. Abajo ves cómo queda.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <button
          type="button"
          aria-label="Punto principal de la foto. Tócala o usa las flechas del teclado"
          className="relative mx-auto block cursor-crosshair rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
          onClick={pick}
          onKeyDown={(event) => {
            const move = MOVES[event.key]
            if (!move) return
            event.preventDefault()
            setFraming((current) => current && { ...current, x: inside(current.x + move[0]), y: inside(current.y + move[1]) })
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ya viene optimizada y hace falta su tamaño real */}
          <img
            src={src}
            alt=""
            className="block max-h-[34svh] w-auto max-w-full rounded-lg"
            onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) =>
              setFraming((current) => current ?? { ratio: naturalWidth / naturalHeight, x: 0.5, y: 0.35 })
            }
          />
          {framing && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_rgba(15,26,43,0.8)]"
              style={{ left: `${framing.x * 100}%`, top: `${framing.y * 100}%` }}
            />
          )}
        </button>

        <div className="flex items-end gap-4">
          {SAMPLES.map(({ name, box }) => (
            <figure key={name} className={box.includes("w-full") ? "min-w-0 flex-1" : ""}>
              <div className={`relative overflow-hidden rounded-lg bg-muted [container-type:size] ${box}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={framingStyle(framing)} />
              </div>
              <figcaption className="mt-1 text-sm text-muted-foreground">{name}</figcaption>
            </figure>
          ))}
        </div>

        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel type="button" className="h-11" disabled={busy}>Cancelar</AlertDialogCancel>
          <Button type="button" className="h-11" disabled={busy || !framing} onClick={() => framing && onSave(framing)}>
            {busy ? "Guardando…" : "Guardar encuadre"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
