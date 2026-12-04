"use client"

import { Instagram, Mail, Phone, MapPin, Facebook, Youtube, type LucideIcon } from "lucide-react"
import {
  PHONE_DISPLAY,
  PHONE_LINK,
  EMAIL,
  SOCIAL_LINKS,
  BUSINESS_INFO,
} from "@/lib/config"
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
      className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-[#1a365d] transition-all duration-300"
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
  // Textos legales solo en castellano (vinculantes en esa versión).
  const LEGAL_LINKS = [
    { href: "/privacidad", label: t.privacy },
    { href: "/cookies", label: t.cookies },
    { href: "/aviso-legal", label: t.legal },
  ]

  return (
    <footer
      className="bg-[#111827] text-white/80 py-12 border-t border-white/10"
      role="contentinfo"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          <div>
            <h3 className="font-serif text-2xl text-white mb-4">
              {BUSINESS_INFO.name}
            </h3>
            <p className="text-white/60 leading-relaxed">
              {t.description}
            </p>
          </div>

          <nav aria-label={t.contactAria}>
            <h4 className="font-medium text-white mb-4">{t.contact}</h4>
            <address className="not-italic space-y-3">
              <p className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-accent" aria-hidden="true" />
                <a href={PHONE_LINK} className="hover:text-accent transition-colors">
                  {PHONE_DISPLAY}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-accent" aria-hidden="true" />
                <a href={`mailto:${EMAIL}`} className="break-all transition-colors hover:text-accent">
                  {EMAIL}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-accent" aria-hidden="true" />
                <span>
                  {BUSINESS_INFO.location.city}, {BUSINESS_INFO.location.region}
                </span>
              </p>
            </address>
          </nav>

          <nav aria-label={t.socialAria}>
            <h4 className="font-medium text-white mb-4">{t.follow}</h4>
            <div className="flex gap-4 mb-6">
              {SOCIAL_CONFIG.map((social) => (
                <SocialIcon key={social.href} {...social} />
              ))}
            </div>
            <p className="text-white/40 text-xs leading-relaxed">
              {t.tagline}
            </p>
          </nav>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4 text-white/50 text-sm">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p>© {currentYear} {BUSINESS_INFO.name}. {t.rights}</p>
            <p className="text-white/35 text-xs">
              {lang === "en" ? "Web design" : lang === "ca" ? "Disseny web" : "Diseño web"}:{" "}
              <a href="https://www.undalab.es" target="_blank" rel="noopener" className="text-white/60 hover:text-accent transition-colors">Unda Lab</a>
            </p>
          </div>
          <nav aria-label={t.legalAria} className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
            {t.legalNote && <span className="text-white/35">{t.legalNote}:</span>}
            {LEGAL_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-accent transition-colors">
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={openCookiePreferences}
              className="hover:text-accent transition-colors"
            >
              {t.cookieSettings}
            </button>
          </nav>
        </div>
      </div>
    </footer>
  )
}
