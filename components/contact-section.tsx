"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { motion } from "framer-motion"
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react"

import { EMAIL, PHONE_DISPLAY, PHONE_LINK, getWhatsAppLink } from "@/lib/config"
import { useI18n } from "@/components/i18n-provider"

interface ContactFormData {
  name: string
  email: string
  weddingDate: string
  venue: string
  message: string
}

const INITIAL_FORM_STATE: ContactFormData = {
  name: "",
  email: "",
  weddingDate: "",
  venue: "",
  message: "",
}

function trackEvent(name: string, params?: Record<string, string>) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", name, params)
  }
}

/**
 * Campo con etiqueta flotante: la etiqueta vive dentro del campo y sube al
 * enfocar o al tener valor (placeholder=" " + :placeholder-shown). Los
 * errores solo se pintan tras interactuar (:user-invalid).
 */
function Field({
  id,
  label,
  type = "text",
  required,
  autoComplete,
  value,
  onChange,
  textarea,
}: {
  id: string
  label: string
  type?: string
  required?: boolean
  autoComplete?: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  textarea?: boolean
}) {
  const base =
    "peer w-full rounded-2xl border border-white/20 bg-white/[0.06] px-5 pb-3 pt-6 text-white outline-none transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-transparent focus:border-accent focus:bg-white/[0.09] focus:shadow-[0_0_0_4px_rgba(212,165,116,0.15)] [&:user-invalid]:border-red-400/70"
  const isDate = type === "date"

  return (
    <div className="relative">
      {textarea ? (
        <textarea
          id={id}
          rows={4}
          placeholder=" "
          value={value}
          onChange={onChange}
          className={`${base} resize-none`}
        />
      ) : (
        <input
          id={id}
          type={type}
          placeholder=" "
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          className={`${base} ${isDate ? "[color-scheme:dark]" : ""}`}
        />
      )}
      <label
        htmlFor={id}
        className={`pointer-events-none absolute left-5 text-white/60 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          isDate
            ? "top-2 text-[11px] uppercase tracking-[0.14em] text-accent/90"
            : "top-2 text-[11px] uppercase tracking-[0.14em] text-accent/90 peer-placeholder-shown:top-[1.1rem] peer-placeholder-shown:text-base peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:text-white/60 peer-focus:top-2 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-[0.14em] peer-focus:text-accent/90"
        }`}
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
    </div>
  )
}

export function ContactSection() {
  const { t: dict, c } = useI18n()
  const t = dict.contact
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_FORM_STATE)
  const [sent, setSent] = useState(false)
  const [emailHref, setEmailHref] = useState("")

  const handleFieldChange =
    (field: keyof ContactFormData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setFormData((prev) => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    trackEvent("qualify_lead", {
      method: "whatsapp_form",
      wedding_date: formData.weddingDate,
    })

    const message = [
      t.wa.hello(formData.name),
      "",
      `${t.wa.date}: ${formData.weddingDate}`,
      formData.venue ? `${t.wa.venue}: ${formData.venue}` : null,
      `${t.wa.email}: ${formData.email}`,
      "",
      formData.message ? `${t.wa.message}: ${formData.message}` : null,
    ]
      .filter((line): line is string => line !== null)
      .join("\n")

    setSent(true)
    setEmailHref(
      `mailto:${EMAIL}?subject=${encodeURIComponent(t.fallbackSubject)}&body=${encodeURIComponent(message)}`,
    )
    // Deja a gtag escribir en dataLayer antes de abrir la pestaña.
    setTimeout(() => window.open(getWhatsAppLink(message), "_blank"), 100)
  }

  const handleDirectWhatsApp = () => {
    trackEvent("qualify_lead", { method: "whatsapp_direct" })
    setTimeout(() => window.open(getWhatsAppLink(c.whatsapp.general), "_blank"), 100)
  }

  return (
    <section
      id="contacto"
      className="relative overflow-hidden bg-gradient-to-b from-[#111827] to-[#0b1220] py-[clamp(3.75rem,7vw,6.5rem)]"
      aria-label={t.sectionAria}
      itemScope
      itemType="https://schema.org/ContactPage"
    >
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          className="lg:col-span-5"
        >
          <p className="mb-5 text-xs uppercase tracking-[0.22em] text-accent">{t.eyebrow}</p>
          <h2
            className="mb-5 font-serif text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-[1.08] text-balance text-white"
            itemProp="name"
          >
            {t.title}
          </h2>
          <p className="max-w-[42ch] leading-relaxed text-white/70" itemProp="description">
            {t.intro}
          </p>

          <ul className="mt-10 space-y-5 text-white/85">
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-accent">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <a href={PHONE_LINK} className="transition-colors hover:text-accent">
                {PHONE_DISPLAY}
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-accent">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <a href={`mailto:${EMAIL}`} className="break-all transition-colors hover:text-accent">
                {EMAIL}
              </a>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-accent">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              {t.where}
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-accent">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              {t.response}
            </li>
          </ul>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1], delay: 0.1 }}
          className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-md sm:p-8 lg:col-span-7"
        >
          <form
            onSubmit={handleSubmit}
            className="grid gap-4 sm:grid-cols-2"
            aria-label={t.formAria}
          >
            <Field id="contact-name" label={t.fields.name} required autoComplete="name" value={formData.name} onChange={handleFieldChange("name")} />
            <Field id="contact-email" label={t.fields.email} type="email" required autoComplete="email" value={formData.email} onChange={handleFieldChange("email")} />
            <Field id="contact-date" label={t.fields.date} type="date" required value={formData.weddingDate} onChange={handleFieldChange("weddingDate")} />
            <Field id="contact-venue" label={t.fields.venue} value={formData.venue} onChange={handleFieldChange("venue")} />
            <div className="sm:col-span-2">
              <Field id="contact-message" label={t.fields.message} textarea value={formData.message} onChange={handleFieldChange("message")} />
            </div>

            <button
              type="submit"
              className="group relative mt-2 flex h-14 items-center justify-center gap-3 overflow-hidden rounded-2xl bg-accent px-8 text-base font-semibold uppercase tracking-wide text-[#1a365d] shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:translate-y-0 sm:col-span-2"
            >
              <span
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                aria-hidden="true"
              />
              <Send className="relative h-5 w-5 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-0.5" aria-hidden="true" />
              <span className="relative">{sent ? t.sending : t.submit}</span>
            </button>
          </form>

          <p role="status" className="text-center text-sm text-white/70">
            {sent && (
              <span className="mt-4 block">
                {t.fallback}{" "}
                <a
                  href={emailHref}
                  onClick={() => trackEvent("qualify_lead", { method: "email_fallback" })}
                  className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
                >
                  {t.fallbackLink}
                </a>
              </span>
            )}
          </p>

          <div className="mt-6 flex items-center gap-4 text-sm text-white/50">
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />{t.or}
            <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={handleDirectWhatsApp}
            className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-2xl border-2 border-accent/40 text-base font-semibold uppercase tracking-wide text-accent transition-colors duration-300 hover:border-accent hover:bg-accent/10"
            aria-label={t.chatAria}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {t.chatNow}
          </button>
        </motion.div>
      </div>
    </section>
  )
}
