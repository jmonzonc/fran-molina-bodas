export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
  }
}

/** Llamada JSON del panel: convierte cualquier respuesta fallida en un Error legible. */
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init).catch(() => {
    throw new ApiError("No hay conexión. Inténtalo de nuevo.")
  })
  const body = await response.json().catch(() => null)
  if (response.status === 401 && url !== "/api/auth") {
    throw new ApiError("La sesión ha caducado. Recarga la página y vuelve a entrar.", 401)
  }
  if (!response.ok) throw new ApiError(body?.error ?? `Error ${response.status}. Inténtalo de nuevo.`, response.status)
  return body as T
}

export const sendJson = <T>(method: "POST" | "PUT" | "PATCH" | "DELETE", url: string, body: unknown) =>
  api<T>(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

export const postJson = <T>(url: string, body: unknown) => sendJson<T>("POST", url, body)
