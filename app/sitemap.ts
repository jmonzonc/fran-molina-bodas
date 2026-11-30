import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/config'
import { languageAlternates } from '@/lib/i18n/config'

/**
 * Genera el sitemap.xml dinámicamente para SEO.
 *
 * IMPORTANTE: Los anchors (#portfolio, #servicios, etc.) NO deben
 * incluirse en el sitemap. Google los ignora porque son fragmentos
 * del lado del cliente, no URLs rastreables independientemente.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date().toISOString()

  return [
    {
      url: SITE_URL,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1,
      alternates: { languages: languageAlternates('home', SITE_URL) },
    },
    // ─── VERSIONES CA / EN (hreflang recíproco) ───
    ...(['ca', 'en'] as const).map((lang) => ({
      url: languageAlternates('home', SITE_URL)[lang],
      lastModified: currentDate,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      alternates: { languages: languageAlternates('home', SITE_URL) },
    })),
    ...(['ca', 'en'] as const).map((lang) => ({
      url: languageAlternates('services', SITE_URL)[lang],
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      alternates: { languages: languageAlternates('services', SITE_URL) },
    })),

    // ─── PÁGINAS DE CONTENIDO ───
    {
      url: `${SITE_URL}/servicios`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
      alternates: { languages: languageAlternates('services', SITE_URL) },
    },

    // ─── PÁGINAS DE UBICACIÓN (SEO local, es/ca/en con hreflang) ───
    ...(['tarragona', 'barcelona', 'girona', 'videoTarragona'] as const).flatMap((key) =>
      (['es', 'ca', 'en'] as const).map((lang) => ({
        url: languageAlternates(key, SITE_URL)[lang],
        lastModified: currentDate,
        changeFrequency: 'monthly' as const,
        priority: lang === 'es' ? 0.8 : 0.6,
        alternates: { languages: languageAlternates(key, SITE_URL) },
      })),
    ),

    // ─── LEGALES ───
    {
      url: `${SITE_URL}/privacidad`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/cookies`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/aviso-legal`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}
