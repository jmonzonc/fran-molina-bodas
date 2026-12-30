"use client"

import Link from "next/link"
import { Instagram, Mail, Phone, MapPin, Facebook, Youtube, type LucideIcon } from "lucide-react"
import {
  PHONE_DISPLAY,
  PHONE_LINK,
  EMAIL,
  SOCIAL_LINKS,
  BUSINESS_INFO,
} from "@/lib/config"
import { BLOG_PATH } from "@/lib/blog/config"
import { ROUTES } from "@/lib/i18n/config"
import { LOCATION_KEYS, LOCATION_LABELS } from "@/lib/location-links"
import { useI18n } from "@/components/i18n-provider"

interface SocialLink {
  href: string
  label: string
  icon: LucideIcon
}

function openCookiePreferences() {
  window.dispatchEvent(new CustomEvent("open-cookie-preferences"))
}

function SocialIcon({ href, label, icon: Icon }: SocialLink) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-white/85 transition-colors duration-300 hover:bg-accent/20 hover:text-accent"
      aria-label={label}
    >
      <Icon className="w-5 h-5" aria-hidden="true" />
    </a>
  )
}

export function Footer() {
  const currentYear = new Date().getFullYear()
  const { t: dict, lang } = useI18n()
  const t = dict.footer
  const SOCIAL_CONFIG: SocialLink[] = [
    { href: SOCIAL_LINKS.instagram, label: t.instagram, icon: Instagram },
    { href: SOCIAL_LINKS.facebook, label: t.facebook, icon: Facebook },
    { href: SOCIAL_LINKS.youtube, label: t.youtube, icon: Youtube },
  ]
  // Enlaces en el HTML servido: el desplegable del menú solo existe al abrirlo.
  const EXPLORE_LINKS = [
    { href: ROUTES[lang].services, label: t.services },
    { href: ROUTES[lang].portfolio, label: dict.nav.portfolio },
    ...LOCATION_KEYS.map((key) => ({ href: ROUTES[lang][key], label: LOCATION_LABELS[lang][key] })),
    ...(lang === "es" ? [{ href: BLOG_PATH, label: "Blog para organizar la boda" }] : []),
  ]
  // Textos legales solo en castellano (vinculantes en esa versión).
  const LEGAL_LINKS = [
    { href: "/privacidad", label: t.privacy },
    { href: "/cookies", label: t.cookies },
    { href: "/aviso-legal", label: t.legal },
  ]

  return (
    <footer
      className="sobre-oscuro bg-[#111827] text-white/80 pb-28 pt-12 border-t border-white/10"
      role="contentinfo"
    >
      <div className="mx-auto max-w-[1376px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-14 xl:grid-cols-[1.15fr_1.1fr_1.2fr_0.9fr] xl:gap-10">

          <div>
            <h3 className="font-serif text-2xl text-white mb-4">
              {BUSINESS_INFO.name}
            </h3>
            <p className="max-w-[46ch] leading-relaxed text-white/70">
              {t.description}
            </p>
          </div>

          <nav aria-label={t.explore}>
            <h4 className="font-medium text-white mb-4">{t.explore}</h4>
            <ul className="space-y-1">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center transition-colors duration-300 hover:text-accent md:min-h-9">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t.contactAria}>
            <h4 className="font-medium text-white mb-4">{t.contact}</h4>
            <address className="space-y-1 not-italic">
              <p className="flex min-h-11 items-center gap-3 md:min-h-9">
                <Phone className="w-4 h-4 text-accent" aria-hidden="true" />
                <a href={PHONE_LINK} className="tabular inline-flex min-h-11 items-center transition-colors duration-300 hover:text-accent md:min-h-9">
                  {PHONE_DISPLAY}
                </a>
              </p>
              <p className="flex min-h-11 items-center gap-3 md:min-h-9">
                <Mail className="w-4 h-4 text-accent" aria-hidden="true" />
                <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center break-all transition-colors duration-300 hover:text-accent md:min-h-9">
                  {EMAIL}
                </a>
              </p>
              <p className="flex min-h-11 items-center gap-3 md:min-h-9">
                <MapPin className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>
                  {BUSINESS_INFO.location.city}, {BUSINESS_INFO.location.region}
                </span>
              </p>
            </address>
          </nav>

          <nav aria-label={t.socialAria}>
            <h4 className="font-medium text-white mb-4">{t.follow}</h4>
            <div className="mb-6 flex gap-3">
              {SOCIAL_CONFIG.map((social) => (
                <SocialIcon key={social.href} {...social} />
              ))}
            </div>
            <p className="max-w-[40ch] text-xs leading-relaxed text-white/60">
              {t.tagline}
            </p>
          </nav>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center text-sm text-white/65">
          <div className="flex flex-col items-start gap-1">
            <p>© {currentYear} {BUSINESS_INFO.name}. {t.rights}</p>
            <p className="text-xs text-white/60">
              {lang === "en" ? "Web design" : lang === "ca" ? "Disseny web" : "Diseño web"}:{" "}
              <a href="https://www.undalab.es" target="_blank" rel="noopener" className="text-white/80 transition-colors duration-300 hover:text-accent">undalab</a>
            </p>
          </div>
          <nav aria-label={t.legalAria} className="flex flex-wrap items-center gap-x-5 md:gap-x-6">
            {t.legalNote && <span className="text-white/60">{t.legalNote}:</span>}
            {LEGAL_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="inline-flex min-h-11 items-center transition-colors duration-300 hover:text-accent">
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={openCookiePreferences}
              className="inline-flex min-h-11 items-center transition-colors duration-300 hover:text-accent"
            >
              {t.cookieSettings}
            </button>
          </nav>
        </div>
      </div>
    </footer>
  )
}
