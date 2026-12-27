"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useI18n } from "@/components/i18n-provider"
import { X } from "lucide-react"
import {
  ALL_ACCEPTED,
  DEFAULT_DENIED,
  getConsent,
  initGoogleConsentDefaults,
  saveConsent,
  type ConsentCategories,
} from "@/lib/cookie-consent"

type View = "banner" | "preferences"

export function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [view, setView] = useState<View>("banner")
  const [prefs, setPrefs] = useState<ConsentCategories>(DEFAULT_DENIED)

  useEffect(() => {
    initGoogleConsentDefaults()
    const existing = getConsent()
    if (!existing) {
      setVisible(true)
    } else {
      setPrefs(existing.categories)
    }

    const handler = () => {
      setView("preferences")
      setVisible(true)
    }
    window.addEventListener("open-cookie-preferences", handler)
    return () => window.removeEventListener("open-cookie-preferences", handler)
  }, [])

  const preferencesOpen = visible && view === "preferences"
  const dialogRef = useRef<HTMLDivElement>(null)
  const bannerOpen = visible && view === "banner"
  const bannerRef = useRef<HTMLDivElement>(null)

  // El botón flotante de WhatsApp se coloca encima del aviso, no detrás.
  useEffect(() => {
    const banner = bannerRef.current
    if (!bannerOpen || !banner) return
    const { style } = document.documentElement
    const observer = new ResizeObserver(() => style.setProperty("--aviso-alto", `${banner.offsetHeight}px`))
    observer.observe(banner)
    return () => {
      observer.disconnect()
      style.removeProperty("--aviso-alto")
    }
  }, [bannerOpen])

  // Preferencias es un diálogo modal: foco dentro, Escape cierra y al salir vuelve a su origen.
  useEffect(() => {
    if (!preferencesOpen) return
    const origin = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    dialog?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisible(false)
      if (e.key !== "Tab" || !dialog) return
      const items = dialog.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]")
      const first = items[0]
      const last = items[items.length - 1]
      const current = document.activeElement
      if (e.shiftKey && (current === first || current === dialog)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      if (origin?.isConnected) origin.focus()
    }
  }, [preferencesOpen])

  const handleAcceptAll = () => {
    saveConsent(ALL_ACCEPTED)
    setVisible(false)
  }

  const handleRejectAll = () => {
    saveConsent(DEFAULT_DENIED)
    setVisible(false)
  }

  const handleSavePreferences = () => {
    saveConsent(prefs)
    setVisible(false)
  }

  if (!visible) return null

  // ─── Banner inferior ────────────────────────────────────────────
  if (view === "banner") {
    return (
      <div
        ref={bannerRef}
        className="aviso-entrar pointer-events-none fixed bottom-0 left-0 right-0 z-[100] flex justify-center p-4"
        role="dialog"
        aria-labelledby="cookie-banner-title"
      >
        <div className="pointer-events-auto bg-white shadow-2xl border border-neutral-200 w-full max-w-3xl rounded-2xl overflow-hidden">
          <BannerView
            onAcceptAll={handleAcceptAll}
            onRejectAll={handleRejectAll}
            onCustomize={() => setView("preferences")}
          />
        </div>
      </div>
    )
  }

  // ─── Modal de preferencias ──────────────────────────────────────
  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      data-lenis-prevent
      className="fixed inset-0 z-[100] overflow-y-auto outline-none!"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-banner-title"
    >
      <div
        className="fixed inset-0 bg-black/50"
        onClick={() => setVisible(false)}
        aria-hidden="true"
      />
      <div className="relative min-h-full flex items-center justify-center p-4">
        <div className="aviso-entrar relative z-10 bg-white shadow-2xl border border-neutral-200 w-full max-w-2xl rounded-2xl">
          <PreferencesView
            prefs={prefs}
            setPrefs={setPrefs}
            onAcceptAll={handleAcceptAll}
            onRejectAll={handleRejectAll}
            onSave={handleSavePreferences}
            onClose={() => setVisible(false)}
          />
        </div>
      </div>
    </div>
  )
}

function BannerView({
  onAcceptAll,
  onRejectAll,
  onCustomize,
}: {
  onAcceptAll: () => void
  onRejectAll: () => void
  onCustomize: () => void
}) {
  const t = useI18n().t.cookies
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <h2 id="cookie-banner-title" className="font-serif text-lg md:text-2xl text-neutral-900 mb-1.5 sm:mb-3">
        {t.title}
      </h2>
      <p className="text-[13px] sm:text-sm md:text-base text-neutral-600 leading-snug sm:leading-relaxed mb-3 sm:mb-6">
        {t.body}{" "}
        <Link href="/cookies" className="text-[#1a365d] underline underline-offset-2 hover:text-[#0f2440]">
          {t.policy}
        </Link>.
      </p>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 sm:flex sm:gap-3 sm:justify-end">
        <button
          type="button"
          onClick={onCustomize}
          className="min-h-11 px-3 sm:px-5 py-2.5 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100 transition-colors order-3 col-span-2 sm:order-1"
        >
          {t.customize}
        </button>
        <button
          type="button"
          onClick={onRejectAll}
          className="min-h-11 px-3 sm:px-5 py-2.5 rounded-xl text-sm font-medium border border-neutral-300 text-neutral-800 hover:bg-neutral-50 transition-colors order-1 sm:order-2"
        >
          {t.rejectAll}
        </button>
        <button
          type="button"
          onClick={onAcceptAll}
          className="min-h-11 px-3 sm:px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1a365d] text-white hover:bg-[#0f2440] transition-colors order-2 sm:order-3"
        >
          {t.acceptAll}
        </button>
      </div>
    </div>
  )
}

function PreferencesView({
  prefs,
  setPrefs,
  onAcceptAll,
  onRejectAll,
  onSave,
  onClose,
}: {
  prefs: ConsentCategories
  setPrefs: (p: ConsentCategories) => void
  onAcceptAll: () => void
  onRejectAll: () => void
  onSave: () => void
  onClose: () => void
}) {
  const t = useI18n().t.cookies
  return (
    <div className="p-6 md:p-8 max-h-[90vh] overflow-y-auto">
      <div className="flex items-start justify-between mb-6">
        <h2 id="cookie-banner-title" className="font-serif text-2xl text-neutral-900">
          {t.prefsTitle}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="-mr-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-neutral-100"
        >
          <X className="w-5 h-5 text-neutral-600" />
        </button>
      </div>

      <p className="text-sm text-neutral-600 leading-relaxed mb-6">
        {t.prefsIntro}
      </p>

      <div className="space-y-3 mb-8">
        <CategoryRow
          title={t.necessary[0]}
          description={t.necessary[1]}
          checked
          disabled
        />
        <CategoryRow
          title={t.analytics[0]}
          description={t.analytics[1]}
          checked={prefs.analytics}
          onChange={(v) => setPrefs({ ...prefs, analytics: v })}
        />
        <CategoryRow
          title={t.marketing[0]}
          description={t.marketing[1]}
          checked={prefs.marketing}
          onChange={(v) => setPrefs({ ...prefs, marketing: v })}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:justify-between">
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={onRejectAll}
            className="min-h-11 px-4 py-2.5 rounded-xl text-sm font-medium border border-neutral-300 text-neutral-800 hover:bg-neutral-50 transition-colors"
          >
            {t.rejectAll}
          </button>
          <button
            type="button"
            onClick={onAcceptAll}
            className="min-h-11 px-4 py-2.5 rounded-xl text-sm font-medium border border-neutral-300 text-neutral-800 hover:bg-neutral-50 transition-colors"
          >
            {t.acceptAll}
          </button>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="min-h-11 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#1a365d] text-white hover:bg-[#0f2440] transition-colors"
        >
          {t.save}
        </button>
      </div>
    </div>
  )
}

function CategoryRow({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange?: (v: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-neutral-200 bg-neutral-50">
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-neutral-900 mb-1">{title}</h3>
        <p className="text-xs text-neutral-600 leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors after:absolute after:-inset-x-1 after:-inset-y-2.5 ${
          checked ? "bg-[#1a365d]" : "bg-neutral-300"
        } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  )
}
