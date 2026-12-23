"use client"

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"

import { postJson } from "@/lib/admin-api"
import { cta } from "@/lib/cta"

/** Pide el código, o entra directamente si viene en el enlace o en el QR (tras la almohadilla). */
export function AccessForm({ slug }: { slug: string }) {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const tried = useRef(false)

  const enter = useCallback(
    async (value: string) => {
      setPending(true)
      setError("")
      try {
        await postJson(`/api/entrega/${slug}`, { code: value })
        // Recarga sin la almohadilla: el router de Next la volvería a poner en la barra.
        window.location.replace(window.location.pathname)
      } catch (cause) {
        setError((cause as Error).message)
        setPending(false)
      }
    },
    [slug],
  )

  useEffect(() => {
    const fromLink = window.location.hash.slice(1)
    if (tried.current || !fromLink) return
    tried.current = true
    window.history.replaceState(null, "", window.location.pathname)
    setCode(fromLink)
    void enter(fromLink)
  }, [enter])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void enter(code)
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="codigo" className="block">Escribe el código que te ha dado la pareja.</label>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          id="codigo" name="codigo" required autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={20}
          placeholder="XXXX-XXXX" value={code} onChange={(event) => setCode(event.target.value)}
          aria-invalid={Boolean(error)} aria-describedby={error ? "codigo-error" : undefined}
          className="h-14 min-w-0 flex-1 rounded-2xl border border-primary/30 bg-card px-5 tabular text-lg uppercase tracking-widest text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <button type="submit" disabled={pending} className={cta({ size: "lg", className: "disabled:opacity-70" })}>
          {pending ? "Entrando…" : "Ver las fotos"}
        </button>
      </div>
      {error && <p id="codigo-error" role="alert" className="mt-4 text-base text-red-700">{error}</p>}
    </form>
  )
}
