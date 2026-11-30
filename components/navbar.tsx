"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronDown, MapPin, Menu, X } from "lucide-react"

import { BUSINESS_INFO } from "@/lib/config"
import { useI18n } from "@/components/i18n-provider"
import { LOCALES, ROUTES, equivalentPath, homeAnchor, type Locale } from "@/lib/i18n/config"

const locationsFor = (lang: Locale) => [
  { href: ROUTES[lang].tarragona, label: "Tarragona" },
  { href: ROUTES[lang].barcelona, label: "Barcelona" },
  { href: ROUTES[lang].girona, label: "Girona" },
]

function navLinks(lang: Locale, t: { portfolio: string; services: string; prices: string; faq: string }) {
  return [
    { href: homeAnchor(lang, "portfolio"), label: t.portfolio, section: "portfolio" },
    { href: ROUTES[lang].services, label: t.services, section: "servicios" },
    { href: homeAnchor(lang, "precios"), label: t.prices, section: "precios" },
    { href: homeAnchor(lang, "preguntas-frecuentes"), label: t.faq, section: "preguntas-frecuentes" },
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
          className={`rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
            code === lang ? "bg-white/15 text-[#d4a574]" : "text-white/60 hover:text-white"
          }`}
        >
          {code}
        </a>
      ))}
    </div>
  )
}

const EASE = [0.23, 1, 0.32, 1] as const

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

  useEffect(() => {
    setMobileOpen(false)
    setLocationsOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!isHome) {
      setActiveSection(pathname === ROUTES[lang].services ? "servicios" : null)
      return
    }
    const targets = NAV_LINKS.map((l) => document.getElementById(l.section)).filter(
      (el): el is HTMLElement => el !== null,
    )
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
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
      if (e.key === "Escape") {
        setLocationsOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handleClick)
      document.removeEventListener("keydown", handleKey)
    }
  }, [])

  const bg =
    scrolled || mobileOpen ? "bg-[#111827]/90 backdrop-blur-md shadow-lg" : "bg-transparent"

  return (
    <nav
      className={`fixed left-0 right-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${bg} ${
        hidden && !mobileOpen ? "-translate-y-full" : "translate-y-0"
      }`}
      aria-label={t.mainNav}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:h-20">
        <Link
          href={ROUTES[lang].home}
          className="font-serif text-lg text-white transition-colors hover:text-[#d4a574] md:text-xl"
        >
          {BUSINESS_INFO.shortName}
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.section
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-sm transition-colors ${
                  active ? "text-white" : "text-white/75 hover:text-white"
                }`}
                aria-current={active ? "true" : undefined}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="nav-activo"
                    className="absolute inset-x-4 -bottom-0.5 h-px bg-[#d4a574]"
                    transition={{ type: "spring", duration: 0.5, bounce: 0.15 }}
                  />
                )}
              </Link>
            )
          })}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLocationsOpen((v) => !v)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-white/75 transition-colors hover:text-white"
              aria-expanded={locationsOpen}
              aria-haspopup="true"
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
                  className="absolute right-0 top-full mt-2 w-60 origin-top-right rounded-xl border border-white/10 bg-[#111827]/95 py-2 shadow-2xl backdrop-blur-md"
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
                        {t.weddingsIn} {loc.label}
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
            className="ml-3 whitespace-nowrap rounded-xl bg-[#d4a574] px-6 py-2.5 text-sm font-semibold uppercase tracking-wide text-[#1a365d] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#dfb88d]"
          >
            {t.book}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="p-2 text-white lg:hidden"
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
            <div className="space-y-1 px-6 py-4">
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
                <p className="flex items-center gap-2 px-4 py-2 text-xs font-medium uppercase tracking-wider text-white/40">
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
                      {t.weddingsIn} {loc.label}
                    </Link>
                  )
                })}
              </div>

              <LanguageSwitch lang={lang} pathname={pathname} label={t.language} className="justify-center px-4 pt-3" />

              <Link
                href={homeAnchor(lang, "contacto")}
                onClick={() => setMobileOpen(false)}
                className="mt-4 block w-full rounded-xl bg-[#d4a574] px-6 py-3 text-center font-semibold uppercase tracking-wide text-[#1a365d] transition-colors hover:bg-[#dfb88d]"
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
