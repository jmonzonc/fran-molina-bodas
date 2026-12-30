"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, MapPin, Menu, X } from "lucide-react"

import { BUSINESS_INFO } from "@/lib/config"
import { BLOG_PATH } from "@/lib/blog/config"
import { cta } from "@/lib/cta"
import { EASE_SUAVE as EASE } from "@/lib/motion"
import { useI18n } from "@/components/i18n-provider"
import { LOCATION_KEYS, LOCATION_LABELS } from "@/lib/location-links"
import { LOCALES, ROUTES, equivalentPath, homeAnchor, type Locale } from "@/lib/i18n/config"

const locationsFor = (lang: Locale) =>
  LOCATION_KEYS.map((key) => ({ href: ROUTES[lang][key], label: LOCATION_LABELS[lang][key] }))

function navLinks(lang: Locale, t: { portfolio: string; services: string; prices: string; faq: string }) {
  return [
    { href: ROUTES[lang].portfolio, label: t.portfolio, section: "portfolio" },
    { href: ROUTES[lang].services, label: t.services, section: "servicios" },
    { href: homeAnchor(lang, "precios"), label: t.prices, section: "precios" },
    { href: homeAnchor(lang, "preguntas-frecuentes"), label: t.faq, section: "preguntas-frecuentes" },
    // El blog solo existe en castellano.
    ...(lang === "es" ? [{ href: BLOG_PATH, label: "Blog", section: "blog" }] : []),
  ]
}

/** Selector ES · CA · EN: cambia a la página equivalente del otro idioma. */
function LanguageSwitch({ lang, pathname, label, className = "" }: { lang: Locale; pathname: string; label: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={`flex items-center gap-0.5 ${className}`}>
      {LOCALES.map((code) => (
        <a
          key={code}
          href={equivalentPath(pathname, code)}
          hrefLang={code}
          lang={code}
          aria-current={code === lang ? "true" : undefined}
          className={`inline-flex min-h-11 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            code === lang ? "text-[#d4a574] underline decoration-1 underline-offset-[6px]" : "text-white/70 hover:text-white"
          }`}
        >
          {code}
        </a>
      ))}
    </div>
  )
}

/**
 * Navegación v2 — mismo aspecto (azul noche, dorado, botón Reservar) con:
 * - se oculta al bajar y vuelve al subir o al recibir foco;
 * - indicador dorado bajo la sección visible en la home;
 * - desplegable de ubicaciones y menú móvil animados;
 * - enlaces reales (<Link>): el scroll suave a anclas lo resuelve Lenis.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [locationsOpen, setLocationsOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const locationsButtonRef = useRef<HTMLButtonElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const pathname = usePathname()
  const { lang, t: dict } = useI18n()
  const t = dict.nav
  const NAV_LINKS = navLinks(lang, t)
  const isHome = pathname === ROUTES[lang].home

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 50)
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > window.innerHeight * 0.6)
        last = y
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // /servicios: su índice fijo se coloca debajo del menú cuando está a la vista.
  useEffect(() => {
    document.documentElement.dataset.menu = hidden && !mobileOpen ? "oculto" : "visible"
  }, [hidden, mobileOpen])

  useEffect(() => {
    if (!mobileOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = "hidden"
    const desktop = window.matchMedia("(min-width: 1024px)")
    const onDesktop = () => setMobileOpen(false)
    desktop.addEventListener("change", onDesktop)
    return () => {
      document.body.style.overflow = overflow
      desktop.removeEventListener("change", onDesktop)
    }
  }, [mobileOpen])

  useEffect(() => {
    setMobileOpen(false)
    setLocationsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!isHome) {
      const inPortfolio = `${pathname}/`.startsWith(`${ROUTES[lang].portfolio}/`)
      const inBlog = `${pathname}/`.startsWith(`${BLOG_PATH}/`)
      setActiveSection(
        pathname === ROUTES[lang].services ? "servicios" : inPortfolio ? "portfolio" : inBlog ? "blog" : null,
      )
      return
    }
    const targets = NAV_LINKS.map((l) => document.getElementById(l.section)).filter(
      (el): el is HTMLElement => el !== null,
    )
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { id } = entry.target
          if (entry.isIntersecting) setActiveSection(id)
          else setActiveSection((current) => (current === id ? null : current))
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, lang])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLocationsOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (dropdownRef.current?.contains(document.activeElement)) locationsButtonRef.current?.focus()
      else if (menuButtonRef.current?.getAttribute("aria-expanded") === "true") menuButtonRef.current.focus()
      setLocationsOpen(false)
      setMobileOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handleClick)
      document.removeEventListener("keydown", handleKey)
    }
  }, [])

  // Las páginas legales y /admin no tienen hero oscuro: ahí el menú va siempre con fondo.
  const hasHero =
    (Object.values(ROUTES[lang]) as string[]).includes(pathname) || pathname.startsWith(`${ROUTES[lang].portfolio}/`)
  const bg =
    scrolled || mobileOpen || !hasHero ? `bg-[#111827]/90 backdrop-blur-md ${hidden && !mobileOpen ? "" : "shadow-lg"}` : "bg-transparent"

  return (
    <nav
      className={`sobre-oscuro fixed left-0 right-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-suave ${bg} ${
        hidden && !mobileOpen ? "-translate-y-full" : "translate-y-0"
      }`}
      aria-label={t.mainNav}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="mx-auto flex h-16 max-w-[1376px] items-center justify-between px-5 sm:px-8 md:h-20 lg:px-12">
        <Link
          href={ROUTES[lang].home}
          className="inline-flex min-h-11 items-center font-serif text-lg text-white transition-colors hover:text-[#d4a574] md:text-xl"
        >
          {BUSINESS_INFO.shortName}
        </Link>

        <div className="hidden items-center lg:flex xl:gap-1">
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.section
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group/nav relative inline-flex min-h-11 items-center px-3 text-sm transition-colors duration-300 xl:px-4 ${
                  active ? "text-white" : "text-white/75 hover:text-white"
                }`}
                aria-current={active ? "true" : undefined}
              >
                {link.label}
                {!active && (
                  <span
                    className="absolute inset-x-3 bottom-1.5 h-px origin-left scale-x-0 bg-white/40 transition-transform duration-500 ease-suave group-hover/nav:scale-x-100 xl:inset-x-4"
                    aria-hidden="true"
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="nav-activo"
                    className="absolute inset-x-3 bottom-1.5 h-px bg-[#d4a574] xl:inset-x-4"
                    transition={{ type: "spring", duration: 0.5, bounce: 0 }}
                  />
                )}
              </Link>
            )
          })}

          <div className="relative" ref={dropdownRef}>
            <button
              ref={locationsButtonRef}
              type="button"
              onClick={() => setLocationsOpen((v) => !v)}
              className="flex min-h-11 items-center gap-1.5 px-3 text-sm text-white/75 transition-colors duration-300 hover:text-white xl:px-4"
              aria-expanded={locationsOpen}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t.locations}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${locationsOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {locationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="absolute right-0 top-full mt-2 w-72 origin-top-right rounded-xl border border-white/10 bg-[#111827]/95 py-2 shadow-2xl backdrop-blur-md"
                >
                  {locationsFor(lang).map((loc) => {
                    const isActive = pathname === loc.href
                    return (
                      <Link
                        key={loc.href}
                        href={loc.href}
                        onClick={() => setLocationsOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                          isActive
                            ? "bg-white/5 text-[#d4a574]"
                            : "text-white/70 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {loc.label}
                      </Link>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <LanguageSwitch lang={lang} pathname={pathname} label={t.language} className="ml-2 border-l border-white/15 pl-3" />

          <Link
            href={homeAnchor(lang, "contacto")}
            className={`${cta({ size: "sm" })} ml-3 whitespace-nowrap`}
          >
            {t.book}
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="-mr-2.5 flex h-11 w-11 items-center justify-center text-white lg:hidden"
          aria-label={mobileOpen ? t.closeMenu : t.openMenu}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden border-t border-white/10 bg-[#111827]/98 backdrop-blur-md lg:hidden"
          >
            <div className="max-h-[calc(100dvh-4rem)] space-y-1 overflow-y-auto overscroll-contain px-5 pb-24 pt-4 md:max-h-[calc(100dvh-5rem)]">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block w-full rounded-lg px-4 py-3 text-left text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}

              <div className="pb-1 pt-2">
                <p className="flex items-center gap-2 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white/60">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.locations}
                </p>
                {locationsFor(lang).map((loc) => {
                  const isActive = pathname === loc.href
                  return (
                    <Link
                      key={loc.href}
                      href={loc.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-lg px-8 py-3 text-sm transition-colors ${
                        isActive
                          ? "bg-white/5 text-[#d4a574]"
                          : "text-white/70 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {loc.label}
                    </Link>
                  )
                })}
              </div>

              <LanguageSwitch lang={lang} pathname={pathname} label={t.language} className="justify-center px-4 pt-3" />

              <Link
                href={homeAnchor(lang, "contacto")}
                onClick={() => setMobileOpen(false)}
                className={`${cta()} mt-4 w-full`}
              >
                {t.bookDate}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
