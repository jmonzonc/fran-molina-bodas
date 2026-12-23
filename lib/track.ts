/** Contacto iniciado: evento clave de GA4 y conversión importable en Google Ads. */
export function trackLead(method: string, params?: Record<string, string>) {
  window.gtag?.("event", "qualify_lead", { method, ...params })
}
