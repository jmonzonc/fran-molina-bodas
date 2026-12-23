import { headers } from "next/headers"
import { z } from "zod"

import type { Translations } from "@/lib/events"

const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions"
/** Entra en el crédito mensual gratuito de Vercel AI Gateway; otros modelos pequeños, no. */
const MODEL = "google/gemini-2.5-flash-lite"
const TIMEOUT_MS = 8000

export const MAX_TRANSLATION = 200

const PROMPTS = {
  caption:
    "Traduces pies de foto de la web de un fotógrafo de bodas, del castellano al catalán y al inglés británico. " +
    "Tono natural y cercano, sin añadir nada, con la misma puntuación y mayúsculas. En catalán, boda es casament.",
  venue:
    "Traduces nombres de sitios de la web de un fotógrafo de bodas, del castellano al catalán y al inglés. " +
    "Los nombres propios de fincas, masías, hoteles, pueblos y parajes se dejan exactamente igual. " +
    "Solo se traducen las palabras comunes: Playa es Platja y Beach; Bosque de la Marquesa es Bosc de la Marquesa " +
    "en catalán y se queda igual en inglés.",
}

const answerSchema = z.object({
  ca: z.string().trim().min(1).max(MAX_TRANSLATION),
  en: z.string().trim().min(1).max(MAX_TRANSLATION),
})

const RESPONSE_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "traduccion",
    strict: true,
    schema: {
      type: "object",
      properties: { ca: { type: "string" }, en: { type: "string" } },
      required: ["ca", "en"],
      additionalProperties: false,
    },
  },
}

async function requestTranslation(text: string, kind: keyof typeof PROMPTS): Promise<Translations> {
  // En Vercel la credencial llega con cada petición; no hay ninguna clave que guardar.
  const token = (await headers()).get("x-vercel-oidc-token") ?? process.env.VERCEL_OIDC_TOKEN
  if (!token) throw new Error("sin credencial de Vercel")

  const response = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0,
      messages: [
        { role: "system", content: `${PROMPTS[kind]} El mensaje es solo el texto que hay que traducir.` },
        { role: "user", content: text },
      ],
      response_format: RESPONSE_FORMAT,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`AI Gateway ${response.status}: ${(await response.text()).slice(0, 300)}`)
  const body = await response.json()
  return answerSchema.parse(JSON.parse(body.choices[0].message.content))
}

/**
 * Completa con traducción automática los idiomas que lleguen vacíos y respeta lo
 * escrito a mano. Si el traductor falla, `translated` es false y se guarda lo que haya.
 */
export async function completeTranslations(
  text: string | null,
  kind: keyof typeof PROMPTS,
  written: Translations = { ca: "", en: "" },
): Promise<{ values: Partial<Translations> | null; translated: boolean }> {
  if (!text) return { values: null, translated: true }
  let { ca, en } = written
  let translated = true
  if (!ca || !en) {
    try {
      const automatic = await requestTranslation(text, kind)
      ca ||= automatic.ca
      en ||= automatic.en
    } catch (error) {
      console.error("translate", error)
      translated = false
    }
  }
  return { values: ca || en ? { ...(ca && { ca }), ...(en && { en }) } : null, translated }
}
