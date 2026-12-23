"use client"

import { useState } from "react"
import { renderSVG, encode } from "uqr"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { sendJson } from "@/lib/admin-api"
import { SITE_URL } from "@/lib/config"
import { deliveryState, formatCode, formatDay, type DeliverySummary } from "@/lib/deliveries"

const QR = { ecc: "M", border: 4 } as const

async function downloadQr(link: string, name: string) {
  const { data, size } = encode(link, QR)
  const scale = Math.ceil(1600 / size)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size * scale
  const context = canvas.getContext("2d")
  if (!context) return
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = "#1a365d"
  data.forEach((row, y) => row.forEach((dark, x) => dark && context.fillRect(x * scale, y * scale, scale, scale)))
  const anchor = document.createElement("a")
  anchor.href = canvas.toDataURL("image/png")
  anchor.download = `QR ${name}.png`
  anchor.click()
}

export function DeliveryShare({ delivery, onChanged }: { delivery: DeliverySummary; onChanged: () => Promise<void> }) {
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const page = `${typeof window === "undefined" ? SITE_URL : window.location.origin}/entrega/${delivery.slug}`
  // El código va tras la almohadilla: abre la página directamente y no llega a ningún servidor ni registro.
  const link = `${page}#${delivery.code}`
  const until = delivery.expires_at ? ` hasta el ${formatDay(delivery.expires_at)}` : ""
  const message = `Ya están las fotos de la boda de ${delivery.title}. Puedes verlas y descargarlas${until}: ${link}`

  const copy = async (text: string, done: string) => {
    setError("")
    await navigator.clipboard.writeText(text).then(
      () => setNotice(done),
      () => setError("El navegador no ha dejado copiarlo. Selecciónalo y cópialo a mano."),
    )
  }

  const renew = async () => {
    setNotice("")
    setError("")
    try {
      await sendJson("PATCH", "/api/admin/deliveries", { id: delivery.id, renew_code: true })
      await onChanged()
      setNotice("Código nuevo. El enlace y el QR anteriores ya no abren la entrega.")
    } catch (cause) {
      setError((cause as Error).message)
    }
  }

  return (
    <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
      <div
        role="img"
        aria-label={`Código QR de la entrega de ${delivery.title}`}
        className="size-44 overflow-hidden rounded-xl border bg-white [&>svg]:size-full"
        dangerouslySetInnerHTML={{ __html: renderSVG(link, { ...QR, blackColor: "#1a365d" }) }}
      />
      <div className="min-w-0 space-y-4">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-muted-foreground">Enlace que entra directamente</dt>
            <dd className="mt-0.5 break-all font-medium">{link}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Código, si alguien entra sin ese enlace</dt>
            <dd className="mt-0.5 tabular text-base font-medium tracking-wider">{formatCode(delivery.code)}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="h-11" onClick={() => void copy(message, "Mensaje copiado. Pégalo en WhatsApp.")}>Copiar mensaje</Button>
          <Button type="button" variant="outline" className="h-11" onClick={() => void copy(link, "Enlace copiado.")}>Copiar enlace</Button>
          <Button type="button" variant="outline" className="h-11" onClick={() => void downloadQr(link, delivery.title)}>Descargar QR</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="ghost" className="h-11">Cambiar código</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Cambiar el código?</AlertDialogTitle>
                <AlertDialogDescription>
                  Los enlaces y los QR que ya hayas repartido dejarán de abrir la entrega. Tendrás que compartir los nuevos.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => void renew()}>Cambiar código</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <p role="status" className="text-sm">
          {notice ? (
            <span className="text-green-800">{notice}</span>
          ) : deliveryState(delivery) !== "open" ? (
            <span className="text-muted-foreground">Puedes repartirlo ya: hasta que se abra, quien entre verá que aún no está lista.</span>
          ) : null}
        </p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </div>
    </div>
  )
}
