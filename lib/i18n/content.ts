import {
  ATOMIC_PRICES,
  BODA_COMPLETA,
  DELIVERABLES as D,
  PACK_COMPLETO,
  PRICE_LIST,
  PRICING_DATA,
  SERVICES,
  WHATSAPP_MESSAGES,
  type PackCompleto,
  type PricingRow,
  type ServiceItem,
} from "@/lib/config"
import { FAQS, type Faq } from "@/lib/faqs"
import { formatMoney } from "@/lib/format"
import type { Locale } from "./config"

/**
 * Contenido de catálogo (servicios, pack, tabla, FAQ, WhatsApp, pies de
 * foto) por idioma.
 *
 * El castellano reutiliza tal cual los objetos de lib/config y lib/faqs:
 * cero cambios en producción. Catálogo e inglés copian esos objetos y
 * solo sustituyen el texto; importes, cestas y ahorros siguen saliendo de
 * ATOMIC_PRICES + createBundle (fuente única de verdad de precios).
 */

type WhatsAppMessages = Record<keyof typeof WHATSAPP_MESSAGES, string>

export interface PortfolioText {
  place: string
  description: string
  alt: string
}

export interface Content {
  services: ServiceItem[]
  pack: PackCompleto
  bodaCompleta: { price: string; individualTotalLabel: string; savingsLabel: string }
  pricing: PricingRow[]
  whatsapp: WhatsAppMessages
  faqs: Faq[]
  money: (n: number) => string
  portfolio: Record<number, PortfolioText>
}

// ─── Pies de foto del portfolio (lugares sin traducir) ─────────────

const PORTFOLIO_ES: Record<number, PortfolioText> = {
  1: { place: "Girona — Can Riera de la Pineda", description: "Un día para recordar", alt: "Pareja junto con el ramo en el bosque en Girona" },
  2: { place: "Tarragona — Bosque de la Marquesa", description: "El amor es para siempre", alt: "Sesión de postboda en el Bosque de la Marquesa, recuerdos junto al mar" },
  3: { place: "Girona — Preboda en la naturaleza", description: "Tranquilidad en pareja", alt: "Sesión de preboda en Girona con pareja enamorada en la naturaleza" },
  4: { place: "Tarragona — El Rourell", description: "Amor mediterráneo", alt: "Pareja enamorada en Fortí del Rourell - Fran Momarch" },
  5: { place: "Barcelona — Castellardal", description: "Ramo de novia", alt: "La novia y el ramo, Castellardal, Barcelona" },
  6: { place: "Girona — Celebración", description: "Mejor con amigos", alt: "Celebrando juntos en Can Riera de la Pineda, Girona" },
  7: { place: "Barcelona — Preboda", description: "Momentos románticos", alt: "Preboda romántica en Barcelona, sesión de fotos para parejas" },
  8: { place: "Tarragona — Playa", description: "Recuerdos junto al mar", alt: "Sesión de postboda junto al mar, Tarragona" },
  9: { place: "Girona — Llegada", description: "El comienzo", alt: "Pareja entrando en la ceremonia en una motocicleta" },
  10: { place: "Tarragona — Atardecer", description: "Recuerdos en la playa", alt: "Sesión de postboda al atardecer, Tarragona" },
  11: { place: "Tarragona — El Rourell, pareja", description: "Momento especial", alt: "Momento íntimo en pareja, Tarragona" },
  12: { place: "Girona — Preboda en pareja", description: "Nuevo capítulo", alt: "Sesión preboda en Girona" },
}

const PORTFOLIO_CA: Record<number, PortfolioText> = {
  1: { place: "Girona — Can Riera de la Pineda", description: "Un dia per recordar", alt: "Parella amb el ram al bosc, a Girona" },
  2: { place: "Tarragona — Bosc de la Marquesa", description: "L'amor és per sempre", alt: "Sessió de postboda al Bosc de la Marquesa, records vora el mar" },
  3: { place: "Girona — Preboda a la natura", description: "Tranquil·litat en parella", alt: "Sessió de preboda a Girona amb una parella enamorada enmig de la natura" },
  4: { place: "Tarragona — El Rourell", description: "Amor mediterrani", alt: "Parella enamorada al Fortí del Rourell - Fran Momarch" },
  5: { place: "Barcelona — Castellardal", description: "Ram de núvia", alt: "La núvia i el ram, Castellardal, Barcelona" },
  6: { place: "Girona — Celebració", description: "Millor amb amics", alt: "Celebrant junts a Can Riera de la Pineda, Girona" },
  7: { place: "Barcelona — Preboda", description: "Moments romàntics", alt: "Preboda romàntica a Barcelona, sessió de fotos de parella" },
  8: { place: "Tarragona — Platja", description: "Records vora el mar", alt: "Sessió de postboda vora el mar, Tarragona" },
  9: { place: "Girona — Arribada", description: "El començament", alt: "Parella arribant a la cerimònia en moto" },
  10: { place: "Tarragona — Posta de sol", description: "Records a la platja", alt: "Sessió de postboda a la posta de sol, Tarragona" },
  11: { place: "Tarragona — El Rourell, parella", description: "Moment especial", alt: "Moment íntim en parella, Tarragona" },
  12: { place: "Girona — Preboda en parella", description: "Nou capítol", alt: "Sessió de preboda a Girona" },
}

const PORTFOLIO_EN: Record<number, PortfolioText> = {
  1: { place: "Girona — Can Riera de la Pineda", description: "A day to remember", alt: "Couple with the bouquet in the woods in Girona" },
  2: { place: "Tarragona — Bosque de la Marquesa", description: "Love is forever", alt: "Post-wedding session at Bosque de la Marquesa, memories by the sea" },
  3: { place: "Girona — Engagement in nature", description: "Quiet time together", alt: "Engagement session in Girona with a couple in love surrounded by nature" },
  4: { place: "Tarragona — El Rourell", description: "Mediterranean love", alt: "Couple in love at Fortí del Rourell - Fran Momarch" },
  5: { place: "Barcelona — Castellardal", description: "Bridal bouquet", alt: "The bride and her bouquet, Castellardal, Barcelona" },
  6: { place: "Girona — Celebration", description: "Better with friends", alt: "Celebrating together at Can Riera de la Pineda, Girona" },
  7: { place: "Barcelona — Engagement", description: "Romantic moments", alt: "Romantic engagement session in Barcelona" },
  8: { place: "Tarragona — Beach", description: "Memories by the sea", alt: "Post-wedding session by the sea, Tarragona" },
  9: { place: "Girona — Arrival", description: "The beginning", alt: "Couple arriving at the ceremony on a motorbike" },
  10: { place: "Tarragona — Sunset", description: "Memories on the beach", alt: "Sunset post-wedding session, Tarragona" },
  11: { place: "Tarragona — El Rourell, the couple", description: "A special moment", alt: "Intimate moment for the couple, Tarragona" },
  12: { place: "Girona — Engagement session", description: "A new chapter", alt: "Engagement session in Girona" },
}

// ─── Constructor común para ca / en ────────────────────────────────

interface Translation {
  services: Record<string, Pick<ServiceItem, "name" | "subtitle" | "description" | "features">>
  pack: Pick<PackCompleto, "name" | "subtitle" | "description" | "features">
  pricing: Record<string, { service: string; description: string }>
  whatsapp: WhatsAppMessages
  faqs: Faq[]
  portfolio: Record<number, PortfolioText>
}

function build(lang: Locale, tr: Translation): Content {
  const money = (n: number) => formatMoney(n, lang)
  const relabel = <T extends { priceNumeric: number; individualTotalLabel?: string; savingsLabel?: string; price: string }>(
    item: T,
    total?: number,
    savings?: number,
  ): T => ({
    ...item,
    price: money(item.priceNumeric),
    ...(total !== undefined ? { individualTotalLabel: money(total) } : {}),
    ...(savings !== undefined ? { savingsLabel: money(savings) } : {}),
  })

  const waKey: Record<string, keyof WhatsAppMessages> = {
    preboda: "preboda",
    "boda-completa": "bodaCompleta",
    postboda: "postboda",
  }

  const services = SERVICES.map((s) => {
    const isBundle = s.id === "boda-completa"
    return {
      ...relabel(s, isBundle ? BODA_COMPLETA.individualTotal : undefined, isBundle ? BODA_COMPLETA.savings : undefined),
      ...tr.services[s.id],
      whatsappMessage: tr.whatsapp[waKey[s.id]],
    }
  })

  const pack: PackCompleto = {
    ...PACK_COMPLETO,
    ...tr.pack,
    price: money(PACK_COMPLETO.priceNumeric),
    individualTotalLabel: money(PACK_COMPLETO.individualTotal),
    savingsLabel: money(PACK_COMPLETO.savings),
    whatsappMessage: tr.whatsapp.packCompleto,
  }

  const BUNDLE_BY_SERVICE: Record<string, { individualTotal: number; savings: number }> = {
    "Boda Completa": BODA_COMPLETA,
    [PACK_COMPLETO.name]: PACK_COMPLETO,
  }

  const pricing = PRICING_DATA.map((row) => {
    const bundle = BUNDLE_BY_SERVICE[row.service]
    return {
      ...relabel(row, bundle?.individualTotal, bundle?.savings),
      ...tr.pricing[row.service],
    }
  })

  return {
    services,
    pack,
    bodaCompleta: {
      price: money(BODA_COMPLETA.priceNumeric),
      individualTotalLabel: money(BODA_COMPLETA.individualTotal),
      savingsLabel: money(BODA_COMPLETA.savings),
    },
    pricing,
    whatsapp: tr.whatsapp,
    faqs: tr.faqs,
    money,
    portfolio: tr.portfolio,
  }
}

// ─── Castellano: objetos originales ────────────────────────────────

const ES: Content = {
  services: SERVICES,
  pack: PACK_COMPLETO,
  bodaCompleta: BODA_COMPLETA,
  pricing: PRICING_DATA,
  whatsapp: WHATSAPP_MESSAGES,
  faqs: FAQS,
  money: (n) => formatMoney(n, "es"),
  portfolio: PORTFOLIO_ES,
}

// ─── Català ───────────────────────────────────────────────────────

const moneyCa = (n: number) => formatMoney(n, "ca")
const moneyEn = (n: number) => formatMoney(n, "en")

const CA = build("ca", {
  services: {
    preboda: {
      name: "Preboda",
      subtitle: "Sessió de parella",
      description: `Sessió de parella de 2-3 hores a la ubicació que trieu. ${D.photosSession}+ fotos editades professionalment i galeria en línia privada descarregable.`,
      features: [
        "Sessió de 2-3 hores a la ubicació que trieu",
        `${D.photosSession}+ fotos editades professionalment`,
        "Galeria en línia privada",
      ],
    },
    "boda-completa": {
      name: "Casament Complet",
      subtitle: "Foto + Vídeo",
      description: `Cobertura de tot el dia del casament (${D.coverageHours} h+) amb fotografia i vídeo cinematogràfic. Més de ${D.photosWedding} fotos editades, highlight reel i galeria en línia privada descarregable.`,
      features: [
        `Cobertura de tot el dia (${D.coverageHours} h+)`,
        "Fotografia i vídeo cinematogràfic",
        `${D.photosWedding}+ fotos editades + highlight reel`,
        "Galeria en línia privada descarregable",
        `Estalvi de ${moneyCa(BODA_COMPLETA.savings)} respecte a contractar foto i vídeo per separat`,
      ],
    },
    postboda: {
      name: "Postboda",
      subtitle: "Sessió artística",
      description:
        "Sessió artística després de la cerimònia en un racó especial de la Costa Daurada. Les darreres fotos amb el vestit, sense presses i amb la parella en el seu moment més autèntic.",
      features: [
        "Sessió artística després de la cerimònia",
        "Ubicació especial a la Costa Daurada",
        "Fotos editades en galeria privada",
      ],
    },
  },
  pack: {
    name: "Pack Complet",
    subtitle: "El vostre casament de principi a fi",
    description:
      "L'experiència completa: de la sessió de preboda a la postboda, amb cobertura total del dia del casament i Same Day Edit per sorprendre els convidats durant el banquet.",
    features: [
      "Sessió de preboda",
      `Casament Complet — fotografia + vídeo (${D.coverageHours} h o més)`,
      "Same Day Edit per projectar al banquet",
      "Sessió de postboda",
      `${D.photosWedding}+ fotos editades + highlight reel`,
      "Galeria en línia privada descarregable",
    ],
  },
  pricing: {
    Preboda: { service: "Preboda", description: "Sessió de parella, 2-3 hores" },
    "Boda — Solo foto": { service: "Casament — Només foto", description: "Reportatge fotogràfic de tot el dia" },
    "Boda — Solo vídeo": { service: "Casament — Només vídeo", description: "Vídeo cinematogràfic de tot el dia" },
    "Boda Completa": { service: "Casament Complet", description: "Fotografia + vídeo de tot el dia" },
    "Same Day Edit": { service: "Same Day Edit", description: "Vídeo editat per projectar al banquet" },
    Postboda: { service: "Postboda", description: "Sessió artística després de la cerimònia" },
    [PACK_COMPLETO.name]: { service: "Pack Complet", description: "Preboda + Casament Complet + Same Day Edit + Postboda" },
  },
  whatsapp: {
    general: "Hola Fran! M'agradaria tenir més informació sobre els teus serveis de fotografia de casaments.",
    preboda: "Hola Fran, m'interessa la sessió de preboda",
    bodaFoto: "Hola Fran, m'interessa el reportatge fotogràfic del casament",
    bodaVideo: "Hola Fran, m'interessa el vídeo cinematogràfic del casament",
    bodaCompleta: "Hola Fran, m'interessa el Casament Complet amb fotografia i vídeo",
    sameDayEdit: "Hola Fran, m'interessa el Same Day Edit",
    postboda: "Hola Fran, m'interessa la sessió de postboda",
    packCompleto: "Hola Fran, m'interessa el Pack Complet (Preboda + Casament Complet + Same Day Edit + Postboda)",
  },
  faqs: [
    {
      id: "precio",
      question: "Quant costa un fotògraf de casaments a Tarragona?",
      answer: `La sessió de preboda comença en ${moneyCa(PRICE_LIST.preboda)}; el casament només amb fotografia, en ${moneyCa(ATOMIC_PRICES.bodaFoto)}; només amb vídeo, en ${moneyCa(ATOMIC_PRICES.bodaVideo)}; i el Casament Complet (foto + vídeo), en ${moneyCa(BODA_COMPLETA.priceNumeric)}. El Pack Complet, amb preboda, casament, Same Day Edit i postboda, costa ${moneyCa(PACK_COMPLETO.priceNumeric)} en lloc de ${moneyCa(PACK_COMPLETO.individualTotal)}. Preus orientatius, IVA no inclòs.`,
    },
    {
      id: "antelacion",
      question: "Amb quanta antelació hem de reservar?",
      answer: `Recomanem entre ${D.bookingMonthsMin} i ${D.bookingMonthsMax} mesos, sobretot per a casaments de primavera (abril–juny) i tardor (setembre–octubre), les temporades amb més demanda a Tarragona i la Costa Daurada. Per al 2027 i el 2028 la disponibilitat és molt limitada. La reserva es confirma amb la signatura del contracte i un dipòsit del ${D.depositPercent} %.`,
    },
    {
      id: "cobertura",
      question: "Feu casaments fora de Tarragona i la Costa Daurada?",
      answer:
        "Sí. Treballem a tot Catalunya: Tarragona, Reus, Salou, Cambrils, Valls, Tortosa, Barcelona, Girona, Sitges i Lleida. També viatgem a altres comunitats i a l'estranger per a casaments de destinació. Consulteu-nos disponibilitat i condicions de desplaçament sense compromís.",
    },
    {
      id: "boda-completa",
      question: "Què inclou el Casament Complet?",
      answer: `Cobreix tot el dia, des dels preparatius fins al ball (${D.coverageHours} hores o més). Inclou fotografia i vídeo cinematogràfic en alta resolució, més de ${D.photosWedding} fotos editades professionalment en galeria en línia privada i un highlight reel de ${D.highlightMinutesMin}–${D.highlightMinutesMax} minuts. Contractat junt costa ${moneyCa(BODA_COMPLETA.priceNumeric)}, ${moneyCa(BODA_COMPLETA.savings)} menys que per separat.`,
    },
    {
      id: "plazos",
      question: "Quant tardeu a lliurar les fotos?",
      answer: `Rebreu una primera selecció de 30–50 fotos en les primeres ${D.previewHours} hores. El reportatge complet es lliura entre ${D.galleryWeeksMin} i ${D.galleryWeeksMax} setmanes després del casament, en una galeria en línia privada amb descàrrega en alta resolució, en color i en blanc i negre, sense cost addicional per compartir-la.`,
    },
    {
      id: "album",
      question: "Podem demanar un àlbum de casament?",
      answer: "Sí, com a extra. Cap pack l'inclou: el podeu afegir a qualsevol reportatge amb fotografia i us preparem un pressupost a part.",
    },
    {
      id: "same-day-edit",
      question: "Què és el Same Day Edit?",
      answer: `És un vídeo cinematogràfic que editem el mateix dia del casament per projectar-lo durant el banquet. Recull els millors moments dels preparatius i la cerimònia en un muntatge de ${D.highlightMinutesMin}–${D.highlightMinutesMax} minuts. Es pot contractar sol per ${moneyCa(PRICE_LIST.sameDayEdit)} o inclòs en el Pack Complet.`,
    },
  ],
  portfolio: PORTFOLIO_CA,
})

// ─── English ──────────────────────────────────────────────────────

const EN = build("en", {
  services: {
    preboda: {
      name: "Engagement Session",
      subtitle: "Couple session",
      description: `A 2-3 hour couple session at a location of your choice. ${D.photosSession}+ professionally edited photos and a private downloadable online gallery.`,
      features: [
        "2-3 hour session at a location of your choice",
        `${D.photosSession}+ professionally edited photos`,
        "Private online gallery",
      ],
    },
    "boda-completa": {
      name: "Full Wedding",
      subtitle: "Photo + Film",
      description: `Full-day wedding coverage (${D.coverageHours} h+) with photography and cinematic film. Over ${D.photosWedding} edited photos, a highlight reel and a private downloadable online gallery.`,
      features: [
        `Full-day coverage (${D.coverageHours} h+)`,
        "Photography and cinematic film",
        `${D.photosWedding}+ edited photos + highlight reel`,
        "Private downloadable online gallery",
        `Save ${moneyEn(BODA_COMPLETA.savings)} compared with booking photo and film separately`,
      ],
    },
    postboda: {
      name: "Post-wedding Session",
      subtitle: "Artistic session",
      description:
        "An artistic session after the wedding at a special spot on the Costa Daurada. The last photos in the dress, unhurried, with the two of you at your most natural.",
      features: [
        "Artistic session after the wedding",
        "Special location on the Costa Daurada",
        "Edited photos in a private gallery",
      ],
    },
  },
  pack: {
    name: "Complete Package",
    subtitle: "Your wedding from start to finish",
    description:
      "The full experience: from the engagement session to the post-wedding shoot, with complete wedding-day coverage and a Same Day Edit to surprise your guests at the reception.",
    features: [
      "Engagement session",
      `Full Wedding — photography + film (${D.coverageHours} h or more)`,
      "Same Day Edit screened at the reception",
      "Post-wedding session",
      `${D.photosWedding}+ edited photos + highlight reel`,
      "Private downloadable online gallery",
    ],
  },
  pricing: {
    Preboda: { service: "Engagement Session", description: "Couple session, 2-3 hours" },
    "Boda — Solo foto": { service: "Wedding — Photo only", description: "Full-day photography coverage" },
    "Boda — Solo vídeo": { service: "Wedding — Film only", description: "Full-day cinematic film" },
    "Boda Completa": { service: "Full Wedding", description: "Full-day photography + film" },
    "Same Day Edit": { service: "Same Day Edit", description: "Edited film screened at the reception" },
    Postboda: { service: "Post-wedding Session", description: "Artistic session after the wedding" },
    [PACK_COMPLETO.name]: { service: "Complete Package", description: "Engagement + Full Wedding + Same Day Edit + Post-wedding" },
  },
  whatsapp: {
    general: "Hi Fran! I would like more information about your wedding photography services.",
    preboda: "Hi Fran, I'm interested in the engagement session",
    bodaFoto: "Hi Fran, I'm interested in wedding photography",
    bodaVideo: "Hi Fran, I'm interested in a cinematic wedding film",
    bodaCompleta: "Hi Fran, I'm interested in the Full Wedding with photo and film",
    sameDayEdit: "Hi Fran, I'm interested in the Same Day Edit",
    postboda: "Hi Fran, I'm interested in the post-wedding session",
    packCompleto: "Hi Fran, I'm interested in the Complete Package (Engagement + Full Wedding + Same Day Edit + Post-wedding)",
  },
  faqs: [
    {
      id: "precio",
      question: "How much does a wedding photographer in Tarragona cost?",
      answer: `The engagement session starts at ${moneyEn(PRICE_LIST.preboda)}; wedding photography only at ${moneyEn(ATOMIC_PRICES.bodaFoto)}; film only at ${moneyEn(ATOMIC_PRICES.bodaVideo)}; and the Full Wedding (photo + film) at ${moneyEn(BODA_COMPLETA.priceNumeric)}. The Complete Package, with engagement session, wedding, Same Day Edit and post-wedding session, costs ${moneyEn(PACK_COMPLETO.priceNumeric)} instead of ${moneyEn(PACK_COMPLETO.individualTotal)}. Guide prices, VAT not included.`,
    },
    {
      id: "antelacion",
      question: "How far in advance should we book?",
      answer: `We recommend ${D.bookingMonthsMin} to ${D.bookingMonthsMax} months, especially for spring (April–June) and autumn (September–October) weddings, the busiest seasons in Tarragona and the Costa Daurada. Availability for 2027 and 2028 is very limited. Your booking is confirmed by signing the contract and paying a ${D.depositPercent}% deposit.`,
    },
    {
      id: "cobertura",
      question: "Do you cover weddings outside Tarragona and the Costa Daurada?",
      answer:
        "Yes. We work across Catalonia: Tarragona, Reus, Salou, Cambrils, Valls, Tortosa, Barcelona, Girona, Sitges and Lleida. We also travel to the rest of Spain and abroad for destination weddings. Ask us about availability and travel terms with no obligation.",
    },
    {
      id: "boda-completa",
      question: "What does the Full Wedding include?",
      answer: `It covers the whole day, from getting ready to the first dance (${D.coverageHours} hours or more). It includes high-resolution photography and cinematic film, over ${D.photosWedding} professionally edited photos in a private online gallery and a ${D.highlightMinutesMin}–${D.highlightMinutesMax} minute highlight reel. Booked together it costs ${moneyEn(BODA_COMPLETA.priceNumeric)}, ${moneyEn(BODA_COMPLETA.savings)} less than separately.`,
    },
    {
      id: "plazos",
      question: "How long does it take to deliver the photos?",
      answer: `You will receive a first selection of 30–50 photos within the first ${D.previewHours} hours. The full collection is delivered ${D.galleryWeeksMin} to ${D.galleryWeeksMax} weeks after the wedding in a private online gallery, with high-resolution downloads in colour and black and white, and no extra cost to share it.`,
    },
    {
      id: "album",
      question: "Can we order a wedding album?",
      answer: "Yes, as an extra. No package includes it: you can add one to any booking with photography and we will quote it separately.",
    },
    {
      id: "same-day-edit",
      question: "What is a Same Day Edit?",
      answer: `It is a cinematic film we edit on the wedding day itself to screen during the reception. It brings together the best moments of getting ready and the ceremony in a ${D.highlightMinutesMin}–${D.highlightMinutesMax} minute edit. It is available on its own for ${moneyEn(PRICE_LIST.sameDayEdit)} or included in the Complete Package.`,
    },
  ],
  portfolio: PORTFOLIO_EN,
})

const CONTENT: Record<Locale, Content> = { es: ES, ca: CA, en: EN }

export function getContent(lang: Locale): Content {
  return CONTENT[lang]
}
