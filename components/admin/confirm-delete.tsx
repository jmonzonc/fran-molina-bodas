"use client"

import { useId, useState, type FormEvent, type ReactNode } from "react"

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
import { Input } from "@/components/ui/input"

const WORD = "eliminar"

/** Confirmación de un borrado definitivo. Con `typed`, además hay que escribir la palabra. */
export function ConfirmDelete({
  title,
  children,
  action,
  typed = false,
  busy,
  error,
  onConfirm,
  onClose,
}: {
  title: string
  children: ReactNode
  action: string
  typed?: boolean
  busy: boolean
  error: string
  onConfirm: () => void
  onClose: () => void
}) {
  const id = useId()
  const [text, setText] = useState("")
  const ready = !typed || text.trim().toLowerCase() === WORD

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (ready && !busy) onConfirm()
  }

  return (
    <AlertDialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <AlertDialogContent>
        <form onSubmit={submit} className="space-y-4">
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{children}</AlertDialogDescription>
          </AlertDialogHeader>
          {typed && (
            <div className="space-y-2">
              <label htmlFor={id} className="block text-sm font-medium">Para confirmar, escribe «{WORD}»</label>
              <Input
                id={id} className="h-11" autoComplete="off" autoCapitalize="none" spellCheck={false}
                value={text} onChange={(event) => setText(event.target.value)}
              />
            </div>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel type="button" className="h-11" disabled={busy}>Cancelar</AlertDialogCancel>
            <Button type="submit" className="h-11 bg-red-700 text-white hover:bg-red-800" disabled={!ready || busy}>
              {busy ? "Borrando…" : action}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
