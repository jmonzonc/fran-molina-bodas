import { z } from "zod"

import type { Translations } from "@/lib/events"

/**
 * Cloudflare Workers AI con el plan gratuito: 10.000 unidades al día y, si se
 * agotan, responde con un error en vez de cobrar.
 */
const MODEL = "@cf/google/gemma-4-26b-a4b-it"
const TIMEOUT_MS = 12000

export const MAX_TRANSLATION = 200

const PROMPT =
  "Traduces frases cortas de la web de un fotógrafo de bodas, del castellano al catalán y al inglés británico. " +
  "Tono natural y cercano, sin añadir nada, con la misma puntuación y mayúsculas. En catalán, boda es casament. " +
  "Los nombres de personas, fincas y sitios se dejan exactamente igual. " +
  "El mensaje es solo el texto que hay que traducir. " +
  'Responde únicamente con un JSON de esta forma: {"ca":"…","en":"…"}'

const answerSchema = z.object({
  ca: z.string().trim().min(1).max(MAX_TRANSLATION),
  en: z.string().trim().min(1).max(MAX_TRANSLATION),
})

async function requestTranslation(text: string): Promise<Translations> {
  const { CLOUDFLARE_AI_TOKEN, R2_ENDPOINT } = process.env
  // El endpoint de R2 empieza por el identificador de la cuenta: https://<cuenta>.r2.cloudflarestorage.com
  const account = R2_ENDPOINT?.match(/^https:\/\/([0-9a-f]{32})\./)?.[1]
  if (!CLOUDFLARE_AI_TOKEN || !account) throw new Error("falta CLOUDFLARE_AI_TOKEN o R2_ENDPOINT")

  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/v1/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${CLOUDFLARE_AI_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      max_completion_tokens: 1000,
      chat_template_kwargs: { enable_thinking: false },
      messages: [
        { role: "system", content: PROMPT },
        { role: "user", content: text },
      ],
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`Workers AI ${response.status}: ${(await response.text()).slice(0, 300)}`)
  const body = await response.json()
  // El modelo puede envolver el JSON en un bloque de código.
  const json = String(body.choices?.[0]?.message?.content).match(/\{[\s\S]*\}/)?.[0]
  if (!json) throw new Error("Workers AI: respuesta sin JSON")
  return answerSchema.parse(JSON.parse(json))
}

/**
 * Completa con traducción automática los idiomas que lleguen vacíos y respeta lo
 * escrito a mano. Si el traductor falla, `translated` es false y se guarda lo que haya.
 */
export async function completeTranslations(
  text: string | null,
  written: Translations = { ca: "", en: "" },
): Promise<{ values: Partial<Translations> | null; translated: boolean }> {
  if (!text) return { values: null, translated: true }
  let { ca, en } = written
  let translated = true
  if (!ca || !en) {
    try {
      const automatic = await requestTranslation(text)
      ca ||= automatic.ca
      en ||= automatic.en
    } catch (error) {
      console.error("translate", error)
      translated = false
    }
  }
  return { values: ca || en ? { ...(ca && { ca }), ...(en && { en }) } : null, translated }
}
