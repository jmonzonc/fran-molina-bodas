/** Piezas de concurrencia de la subida. Solo cliente. */

import { ApiError } from "@/lib/admin-api"

export const ATTEMPTS = 6

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Ejecuta `work` sobre todos los elementos, con un máximo a la vez. */
export async function pool<T>(items: Iterable<T> | AsyncIterable<T>, size: number, work: (item: T) => Promise<void>) {
  const running = new Set<Promise<void>>()
  let failure: { error: unknown } | undefined
  for await (const item of items) {
    if (failure) break
    const task: Promise<void> = work(item)
      .catch((error: unknown) => {
        failure ??= { error }
      })
      .finally(() => running.delete(task))
    running.add(task)
    if (running.size >= size) await Promise.race(running)
  }
  await Promise.all(running)
  if (failure) throw failure.error
}

/** Deja pasar como mucho `size` tareas a la vez; las demás esperan su turno. */
export function limiter(size: number) {
  let free = size
  const waiting: (() => void)[] = []
  return async <T>(work: () => Promise<T>): Promise<T> => {
    if (free > 0) free--
    else await new Promise<void>((resolve) => waiting.push(resolve))
    try {
      return await work()
    } finally {
      const next = waiting.shift()
      if (next) next()
      else free++
    }
  }
}

/** Repite una llamada al servidor si falla la red o el propio servidor, no si la rechaza. */
export async function retry<T>(work: () => Promise<T>, signal: AbortSignal): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    signal.throwIfAborted()
    try {
      return await work()
    } catch (error) {
      signal.throwIfAborted()
      const rejected = error instanceof ApiError && error.status !== undefined && error.status < 500
      if (rejected || attempt === ATTEMPTS) throw error
      await wait(2 ** attempt * 250)
    }
  }
}

/** Junta peticiones sueltas en lotes: mientras uno viaja, se acumula el siguiente. */
export function batcher<In, Out>(size: number, send: (items: In[]) => Promise<Out[]>, delay = 100) {
  const queue: { item: In; resolve: (value: Out) => void; reject: (error: unknown) => void }[] = []
  let sending = 0
  let timer: ReturnType<typeof setTimeout> | undefined

  const flush = () => {
    timer = undefined
    while (queue.length && sending < 2) {
      const lot = queue.splice(0, size)
      sending++
      send(lot.map(({ item }) => item))
        .then(
          (results) => lot.forEach(({ resolve }, i) => resolve(results[i])),
          (error: unknown) => lot.forEach(({ reject }) => reject(error)),
        )
        .finally(() => {
          sending--
          if (queue.length) flush()
        })
    }
  }

  return (item: In) =>
    new Promise<Out>((resolve, reject) => {
      queue.push({ item, resolve, reject })
      timer ??= setTimeout(flush, delay)
    })
}
