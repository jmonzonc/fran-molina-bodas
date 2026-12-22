"use client"

import { useState, type FormEvent } from "react"
import { Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setPending(true)
    setError("")
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null)
    setPending(false)
    if (response?.ok) return onSuccess()
    setError(response?.status === 401 ? "Contraseña incorrecta" : "No se ha podido entrar. Inténtalo de nuevo.")
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border bg-card p-8 shadow-sm">
        <h1 className="flex items-center gap-2 text-lg font-semibold text-primary">
          <Lock className="size-5" aria-hidden="true" />
          Panel de fotos
        </h1>
        <div className="space-y-2">
          <label htmlFor="password" className="block text-sm font-medium">Contraseña</label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-11"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
          />
          {error && <p id="login-error" role="alert" className="text-sm text-red-700">{error}</p>}
        </div>
        <Button type="submit" className="h-11 w-full" disabled={pending}>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </main>
  )
}
