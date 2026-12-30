import {
  ATOMIC_PRICES,
  BODA_COMPLETA,
  BUSINESS_INFO,
  DELIVERABLES,
  PACK_COMPLETO,
  WHATSAPP_MESSAGES,
} from "@/lib/config"
import { formatEUR, formatEURProse } from "@/lib/format"
import type { Locale } from "@/lib/i18n/config"
import { PORTFOLIO_ITEMS } from "@/lib/portfolio-data"

/**
 * Páginas de ubicación (SEO local). Todo el contenido vive aquí y se pinta
 * con components/pages/location-page.tsx. Importes siempre desde config.
 */

export interface LocationFaq {
  question: string
  answer: string
}

export interface LocationOffer {
  name: string
  text: string
  price: string
  featured?: boolean
  message: string
}

export interface LocationVideo {
  videoId: string
  id: string
  title: string
  caption: string
}

export type LocationKey = "tarragona" | "barcelona" | "girona" | "videoTarragona"

export interface LocationData {
  key: LocationKey
  lang: Locale
  /** Ruta sin barra inicial: "fotografo-bodas-tarragona", "ca/fotograf-casaments-tarragona"… */
  slug: string
  city: string
  metaTitle: string
  metaDescription: string
  ogDescription: string
  eyebrow: string
  h1: string
  lede: string
  heroImage: string
  /** Vídeo de fondo del hero; heroImage es entonces su primer fotograma. */
  heroVideo?: string
  heroAlt: string
  heroPosition?: string
  introTitle: string
  intro: string[]
  introImage: { src: string; alt: string }
  portfolioTitle: string
  portfolioIds: number[]
  offersTitle: string
  offersIntro: string
  offers: LocationOffer[]
  videos?: LocationVideo[]
  videosTitle?: string
  areasTitle: string
  areasText: string
  areas: string[]
  faqs: LocationFaq[]
  /** Entradas del blog relacionadas (solo castellano). */
  posts?: string[]
  schema: {
    name: string
    description: string
    serviceType: string
    areaServed: string[]
  }
}

const P = (n: number) => formatEURProse(n)
const YEARS_LINE = `desde ${BUSINESS_INFO.foundedYear}`

function priceFaq(city: string, extra = ""): LocationFaq {
  return {
    question: `¿Cuánto cuesta un fotógrafo de bodas en ${city}?`,
    answer:
      `La preboda y la postboda empiezan en ${P(ATOMIC_PRICES.preboda)} cada una. ` +
      `El reportaje de fotografía de boda, desde ${P(ATOMIC_PRICES.bodaFoto)}; el vídeo, desde ${P(ATOMIC_PRICES.bodaVideo)}; ` +
      `y la Boda Completa con foto y vídeo, desde ${P(BODA_COMPLETA.priceNumeric)} (${P(BODA_COMPLETA.savings)} menos que por separado). ` +
      `El Pack Completo con preboda, foto boda, vídeo boda, Same Day Edit y postboda sale desde ${P(PACK_COMPLETO.priceNumeric)}.` +
      (extra ? ` ${extra}` : ""),
  }
}

const bookingFaq: LocationFaq = {
  question: "¿Con cuánta antelación hay que reservar?",
  answer:
    `Lo habitual es reservar entre ${DELIVERABLES.bookingMonthsMin} y ${DELIVERABLES.bookingMonthsMax} meses antes. ` +
    "Para 2027 y 2028 ya hay fechas cerradas en temporada alta (mayo a octubre), así que conviene preguntar cuanto antes. " +
    `La fecha queda reservada con una señal del ${DELIVERABLES.depositPercent} %.`,
}

const deliveryFaq: LocationFaq = {
  question: "¿Cuándo recibimos las fotos?",
  answer:
    `En las primeras ${DELIVERABLES.previewHours} horas os envío una primera selección de 30–50 fotos para que las compartáis. ` +
    `La galería completa (${DELIVERABLES.photosWedding}+ fotos editadas) llega en ${DELIVERABLES.galleryWeeksMin}–${DELIVERABLES.galleryWeeksMax} semanas.`,
}

function photoOffers(city: string, t: { preboda: string; boda: string; postboda: string }): LocationOffer[] {
  return [
    { name: `Preboda en ${city}`, text: t.preboda, price: formatEUR(ATOMIC_PRICES.preboda), message: WHATSAPP_MESSAGES.preboda },
    { name: `Boda Completa en ${city}`, text: t.boda, price: BODA_COMPLETA.price, featured: true, message: WHATSAPP_MESSAGES.bodaCompleta },
    { name: `Postboda en ${city}`, text: t.postboda, price: formatEUR(ATOMIC_PRICES.postboda), message: WHATSAPP_MESSAGES.postboda },
  ]
}

export const img = (id: number) => PORTFOLIO_ITEMS.find((p) => p.id === id)!

/** Planos de la película de Fran: no se repiten en las páginas de fotografía. */
export const VIDEO_STILLS = {
  hero: "/images/video/vestido.jpg",
  heroVideo: "/videos/video-boda.mp4",
  intro: "/images/video/pareja.jpg",
} as const

export const VIDEO_IDS = { sde: "VqVdUwGVQMg", ceremonia: "n5mSVcUFwcM" } as const

const VIDEOS = {
  sde: { videoId: "VqVdUwGVQMg", id: "video-same-day-edit", title: "Same Day Edit de boda", caption: "Same Day Edit montado durante la boda y proyectado esa misma noche." },
  ceremonia: { videoId: "n5mSVcUFwcM", id: "video-ceremonia", title: "Ceremonia de boda editada", caption: "Ceremonia completa editada, con los votos y el audio limpio." },
} satisfies Record<string, LocationVideo>

// ─── TARRAGONA ───────────────────────────────────────────────

const tarragona: LocationData = {
  key: "tarragona",
  lang: "es",
  slug: "fotografo-bodas-tarragona",
  city: "Tarragona",
  metaTitle: "Fotógrafo de Bodas en Tarragona: Precios y Lugares | Fran Momarch",
  metaDescription: `Fotógrafo y videógrafo de bodas en Tarragona y la Costa Daurada ${YEARS_LINE}. Preboda, boda completa y postboda. Boda Completa desde ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Fotografía y vídeo de bodas en Tarragona, Reus, Salou y Cambrils. Pack Completo desde ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Tarragona y Costa Daurada",
  h1: "Fotógrafo de bodas en Tarragona",
  lede: "Tarragona es mi base. Masías entre viñedos, el Fortí del Rourell, la playa Larga al atardecer: conozco la luz de cada sitio y cuándo llega.",
  heroImage: img(4).image,
  heroAlt: "Pareja en el Fortí del Rourell, Tarragona — fotógrafo de bodas",
  heroPosition: "50% 35%",
  introTitle: "Vuestra boda en Tarragona",
  intro: [
    `Fotografío bodas en Tarragona ${YEARS_LINE}. Trabajo con un estilo natural y cinematográfico: os dejo vivir el día y recojo lo que pasa, sin poses largas.`,
    "Sé a qué hora la luz entra en el Anfiteatro Romano, en qué rincón del Bosque de la Marquesa se filtra el sol y cuánto dura el atardecer en la playa Larga. Ese conocimiento os ahorra tiempo el día de la boda.",
    "Desde los preparativos hasta el último baile, foto y vídeo con un solo equipo y un solo interlocutor.",
  ],
  introImage: { src: img(11).image, alt: img(11).alt },
  portfolioTitle: "Bodas en Tarragona y la Costa Daurada",
  portfolioIds: [4, 2, 8, 10],
  offersTitle: "Servicios en Tarragona",
  offersIntro: "Tarragona, Reus, Salou, Cambrils, Valls y toda la Costa Daurada sin coste de desplazamiento.",
  offers: photoOffers("Tarragona", {
    preboda: "Sesión de pareja de 2-3 horas en el Anfiteatro Romano, el Bosque de la Marquesa, viñedos del Priorat o la playa Larga.",
    boda: `Día completo (${DELIVERABLES.coverageHours} h o más) en el Fortí del Rourell, masías del Camp de Tarragona o cualquier venue de la Costa Daurada. Foto y vídeo, ${DELIVERABLES.photosWedding}+ fotos editadas y highlight.`,
    postboda: "Sesión sin prisas en la playa Larga, el Balcó del Mediterrani o las calas de l'Ametlla de Mar.",
  }),
  areasTitle: "Dónde trabajo en la provincia",
  areasText: "Sin coste de desplazamiento en toda la provincia de Tarragona.",
  areas: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa", "Amposta", "Altafulla", "Torredembarra", "Vila-seca", "El Vendrell", "Priorat", "Montblanc"],
  faqs: [
    priceFaq("Tarragona"),
    {
      question: "¿Qué venues de boda conocéis en Tarragona?",
      answer:
        "El Fortí del Rourell, en el Alt Camp, masías como Mas Calvó, espacios con historia como la Catedral o el Circ Romà, y bodegas del Priorat. Os asesoro sobre la mejor hora y los mejores rincones de cada uno.",
    },
    {
      question: "¿Hacen falta permisos para hacer fotos en Tarragona?",
      answer:
        "En el casco antiguo, el Anfiteatro o la playa del Miracle conviene consultar con el Ayuntamiento si se usan trípodes o iluminación. En masías y venues privados el permiso va incluido. Si hace falta, lo gestiono yo.",
    },
    {
      question: "¿Cubrís Reus, Salou, Cambrils y alrededores?",
      answer:
        "Sí, sin coste de desplazamiento: Reus, Salou, Cambrils, Valls, Tortosa, Altafulla, Torredembarra, Vila-seca y el resto de la provincia. También trabajo en Barcelona, Girona y Lleida.",
    },
    {
      question: "¿Cuál es la mejor hora de luz en Tarragona?",
      answer:
        "La última hora de sol. En junio y julio, hacia las 20:45; en mayo y agosto, desde las 20:15; en septiembre, hacia las 19:30, y en octubre, hacia las 18:40. Para el mar, el atardecer desde el Balcó del Mediterrani o la playa Larga. En masías con arboleda, la luz filtrada del mediodía también funciona.",
    },
    deliveryFaq,
    bookingFaq,
  ],
  posts: ["a-que-hora-casarse-tarragona", "lugares-preboda-tarragona", "presupuesto-fotografo-boda-preguntas"],
  schema: {
    name: "Fotografía y vídeo de bodas en Tarragona",
    description: "Fotografía y videografía de bodas en Tarragona y la Costa Daurada: preboda, boda completa, Same Day Edit y postboda.",
    serviceType: "Fotografía de bodas",
    areaServed: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa"],
  },
}

// ─── BARCELONA ───────────────────────────────────────────────

const barcelona: LocationData = {
  key: "barcelona",
  lang: "es",
  slug: "fotografo-bodas-barcelona",
  city: "Barcelona",
  metaTitle: "Fotógrafo de Bodas en Barcelona | Fran Momarch — Foto y Vídeo",
  metaDescription: `Fotógrafo y videógrafo de bodas en Barcelona ${YEARS_LINE}. Preboda, boda completa y postboda. Desplazamiento incluido. Boda Completa desde ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Fotografía y vídeo de bodas en Barcelona, Penedès y Maresme. Pack Completo desde ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Barcelona y provincia",
  h1: "Fotógrafo de bodas en Barcelona",
  lede: "Masías del Penedès, fincas frente al mar del Maresme y la ciudad como escenario. El desplazamiento desde Tarragona está incluido.",
  heroImage: "/images/barcelona/hero-boda-barcelona.jpg",
  heroAlt: "Boda en Barcelona — fotógrafo de bodas Fran Momarch",
  introTitle: "Vuestra boda en Barcelona",
  intro: [
    `Fotografío bodas en Cataluña ${YEARS_LINE}, y Barcelona es uno de los destinos donde más trabajo. Estilo natural y cinematográfico, sin poses largas.`,
    "Me adapto a cada espacio: una masía en el Penedès pide otra luz y otro ritmo que un hotel en la ciudad o una finca en el Maresme.",
    "Foto y vídeo con un solo equipo, desde los preparativos hasta el último baile.",
  ],
  introImage: { src: img(7).image, alt: img(7).alt },
  portfolioTitle: "Bodas en Barcelona y Girona",
  portfolioIds: [5, 7, 3, 6],
  offersTitle: "Servicios en Barcelona",
  offersIntro: "Desplazamiento a Barcelona y provincia incluido en todos los servicios.",
  offers: photoOffers("Barcelona", {
    preboda: "Sesión de pareja de 2-3 horas en el Gòtic, el Parc de la Ciutadella, las playas del Maresme o el rincón que os represente.",
    boda: `Día completo (${DELIVERABLES.coverageHours} h o más) en masías del Penedès, Can Ribas o cualquier venue de Barcelona. Foto y vídeo, ${DELIVERABLES.photosWedding}+ fotos editadas y highlight.`,
    postboda: "Montjuïc al atardecer, las calas del Garraf, viñedos del Penedès o el modernismo del Eixample.",
  }),
  areasTitle: "Dónde trabajo en Barcelona",
  areasText: "Sin coste de desplazamiento en toda la provincia.",
  areas: ["Barcelona", "Penedès", "Maresme", "Garraf", "Sitges", "Vallès", "Baix Llobregat", "Montserrat"],
  faqs: [
    priceFaq("Barcelona", "El desplazamiento desde Tarragona está incluido."),
    {
      question: "¿Qué venues de boda conocéis en Barcelona?",
      answer:
        "Masías como Mas Rodó, en Mediona, Torre Marimon o Can Ribas, fincas con vistas al mar en el Maresme, espacios urbanos como el Palau de Pedralbes y cavas del Penedès. Os asesoro sobre la mejor hora y los rincones de cada uno.",
    },
    {
      question: "¿Hacen falta permisos para hacer fotos en Barcelona?",
      answer:
        "En espacios públicos como el Parc Güell, la Barceloneta o el Born conviene pedir permiso al Ayuntamiento si se usan trípodes o iluminación. En masías y venues privados va incluido. Si hace falta, lo gestiono yo.",
    },
    {
      question: "¿Cobráis desplazamiento de Tarragona a Barcelona?",
      answer: "No. Barcelona y toda la provincia están incluidas: Maresme, Vallès, Baix Llobregat, Penedès y Garraf.",
    },
    {
      question: "¿Cuál es la mejor hora de luz en Barcelona?",
      answer:
        "La última hora de sol. En junio y julio, hacia las 20:45; en mayo y agosto, desde las 20:15; en septiembre, hacia las 19:30, y en octubre, hacia las 18:40. Para playa o vistas al mar, el atardecer. En jardines y masías con arboleda, la luz filtrada del mediodía también funciona.",
    },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Fotografía y vídeo de bodas en Barcelona",
    description: "Fotografía y videografía de bodas en Barcelona y provincia: preboda, boda completa, Same Day Edit y postboda.",
    serviceType: "Fotografía de bodas",
    areaServed: ["Barcelona", "Penedès", "Maresme", "Garraf", "Vallès"],
  },
}

// ─── GIRONA ──────────────────────────────────────────────────

const girona: LocationData = {
  key: "girona",
  lang: "es",
  slug: "fotografo-bodas-girona",
  city: "Girona",
  metaTitle: "Fotógrafo de Bodas en Girona | Fran Momarch — Foto y Vídeo",
  metaDescription: `Fotógrafo y videógrafo de bodas en Girona y la Costa Brava ${YEARS_LINE}. Preboda, boda completa y postboda. Desplazamiento incluido. Boda Completa desde ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Fotografía y vídeo de bodas en Girona, Empordà y Costa Brava. Pack Completo desde ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Girona, Empordà y Costa Brava",
  h1: "Fotógrafo de bodas en Girona",
  lede: "Masías entre bosques, calas de la Costa Brava y el Barri Vell sobre el Onyar. El desplazamiento está incluido.",
  heroImage: img(1).image,
  heroAlt: "Pareja con ramo en el bosque de Can Riera de la Pineda, Girona",
  heroPosition: "50% 30%",
  introTitle: "Vuestra boda en Girona",
  intro: [
    `Fotografío bodas en Cataluña ${YEARS_LINE}. En Girona he trabajado en masías como Can Riera de la Pineda, en venues frente al mar en Begur y Cadaqués y en el casco antiguo.`,
    "Saber dónde cae la luz a cada hora y qué rincones funcionan en cada finca se nota en las fotos y en el tiempo que pasáis con vuestros invitados.",
    "Foto y vídeo con un solo equipo, desde los preparativos hasta el último baile.",
  ],
  introImage: { src: img(12).image, alt: img(12).alt },
  portfolioTitle: "Bodas en Girona",
  portfolioIds: [1, 6, 9, 3],
  offersTitle: "Servicios en Girona",
  offersIntro: "Girona, Costa Brava, Empordà, Garrotxa y toda la provincia sin coste de desplazamiento.",
  offers: photoOffers("Girona", {
    preboda: "Sesión de pareja de 2-3 horas en el Barri Vell junto al Onyar, la Devesa, calas de Begur o masías del Empordà.",
    boda: `Día completo (${DELIVERABLES.coverageHours} h o más) en Can Riera de la Pineda, Mas Torroella, Castell d'Empordà o venues frente al mar. Foto y vídeo, ${DELIVERABLES.photosWedding}+ fotos editadas y highlight.`,
    postboda: "Calas de la Costa Brava, pueblos del Baix Empordà, bosques de la Garrotxa o los volcanes de Olot.",
  }),
  areasTitle: "Dónde trabajo en Girona",
  areasText: "Sin coste de desplazamiento en toda la provincia.",
  areas: ["Girona", "Costa Brava", "Empordà", "Begur", "Cadaqués", "Calella de Palafrugell", "Garrotxa", "Olot"],
  faqs: [
    priceFaq("Girona", "El desplazamiento a Girona está incluido."),
    {
      question: "¿Qué venues de boda conocéis en Girona?",
      answer:
        "Masías como Can Riera de la Pineda, Mas Torroella o Castell d'Empordà, espacios frente al mar en Cadaqués, Begur o Calella de Palafrugell, y el casco antiguo con la Catedral y las casas del Onyar. Os asesoro sobre las mejores localizaciones.",
    },
    {
      question: "¿Hacen falta permisos para hacer fotos en Girona?",
      answer:
        "En el Barri Vell, la Devesa o el Parc Natural del Cap de Creus conviene consultar si se usa iluminación profesional. En masías y venues privados va incluido. Si hace falta, lo gestiono yo.",
    },
    {
      question: "¿Cobráis desplazamiento de Tarragona a Girona?",
      answer: "No. Girona y toda la provincia están incluidas: Costa Brava, Empordà, Garrotxa y Gironès.",
    },
    {
      question: "¿Cuál es la mejor hora de luz en Girona?",
      answer:
        "La última hora de sol. En junio y julio, hacia las 20:45; en mayo y agosto, desde las 20:15; en septiembre, hacia las 19:30, y en octubre, hacia las 18:40. En masías entre bosques, como Can Riera de la Pineda, la luz de primera hora de la tarde es la más bonita.",
    },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Fotografía y vídeo de bodas en Girona",
    description: "Fotografía y videografía de bodas en Girona, el Empordà y la Costa Brava: preboda, boda completa, Same Day Edit y postboda.",
    serviceType: "Fotografía de bodas",
    areaServed: ["Girona", "Costa Brava", "Empordà", "Garrotxa"],
  },
}

// ─── VÍDEO TARRAGONA ─────────────────────────────────────────

const videoTarragona: LocationData = {
  key: "videoTarragona",
  lang: "es",
  slug: "video-boda-tarragona",
  city: "Tarragona",
  metaTitle: "Vídeo de Bodas en Tarragona | Videógrafo · Fran Momarch",
  metaDescription: `Videógrafo de bodas en Tarragona ${YEARS_LINE}: vídeo cinematográfico, highlight y Same Day Edit. Vídeo de boda desde ${P(ATOMIC_PRICES.bodaVideo)}.`,
  ogDescription: "Vídeo de bodas en Tarragona y Costa Daurada: Same Day Edit, highlight y vídeo cinematográfico.",
  eyebrow: "Vídeo · Tarragona y Costa Daurada",
  h1: "Vídeo de bodas en Tarragona",
  lede: "La voz que se quiebra en los votos, la risa antes del primer baile, el brindis. El vídeo os devuelve el sonido y el movimiento del día.",
  heroImage: VIDEO_STILLS.hero,
  heroVideo: VIDEO_STILLS.heroVideo,
  heroAlt: "La novia junto a su vestido en un salón antiguo, plano de un vídeo de boda",
  heroPosition: "55% 50%",
  introTitle: "Vídeo cinematográfico, no vídeo-reportaje",
  intro: [
    `Soy videógrafo de bodas en Tarragona y la Costa Daurada ${YEARS_LINE}. Cada pieza lleva corrección de color, audio limpio y un montaje que respeta el ritmo real del día, sin recreaciones.`,
    `Si contratáis foto y vídeo juntos, la Boda Completa cuesta ${P(BODA_COMPLETA.savings)} menos que por separado y trabajamos como un solo equipo: nadie se pisa en la ceremonia.`,
  ],
  introImage: { src: VIDEO_STILLS.intro, alt: "Pareja frente a frente, plano de un vídeo de boda" },
  portfolioTitle: "Escenarios en Tarragona",
  portfolioIds: [4, 2, 8, 10],
  videosTitle: "Mirad cómo queda",
  videos: [VIDEOS.sde, VIDEOS.ceremonia],
  offersTitle: "Formatos de vídeo",
  offersIntro: "Vídeo solo, Same Day Edit como extra o foto y vídeo juntos.",
  offers: [
    {
      name: "Vídeo de boda",
      text: `Día completo con highlight de ${DELIVERABLES.highlightMinutesMin}-${DELIVERABLES.highlightMinutesMax} minutos para compartir y la película de la boda con votos y discursos.`,
      price: formatEUR(ATOMIC_PRICES.bodaVideo),
      message: WHATSAPP_MESSAGES.bodaVideo,
    },
    {
      name: "Boda Completa",
      text: `Foto y vídeo con un solo equipo, ${DELIVERABLES.photosWedding}+ fotos editadas y highlight. ${P(BODA_COMPLETA.savings)} menos que contratarlos por separado.`,
      price: BODA_COMPLETA.price,
      featured: true,
      message: WHATSAPP_MESSAGES.bodaCompleta,
    },
    {
      name: "Same Day Edit",
      text: "Montaje de unos minutos editado durante la boda y proyectado en el banquete. Se añade a cualquier cobertura de vídeo.",
      price: formatEUR(ATOMIC_PRICES.sameDayEdit),
      message: WHATSAPP_MESSAGES.sameDayEdit,
    },
  ],
  areasTitle: "Dónde grabo",
  areasText: "Sin coste de desplazamiento en la provincia de Tarragona. También Barcelona y Girona.",
  areas: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa", "Barcelona", "Girona"],
  faqs: [
    {
      question: "¿Cuánto dura el vídeo de boda?",
      answer:
        `El highlight dura ${DELIVERABLES.highlightMinutesMin}-${DELIVERABLES.highlightMinutesMax} minutos y el Same Day Edit, unos minutos. La película de la boda es más larga y conserva votos y discursos completos. La duración se acuerda antes de la boda.`,
    },
    {
      question: "¿Cuándo se entrega el vídeo?",
      answer:
        "El Same Day Edit, la misma noche de la boda. El highlight y la película, entre 8 y 12 semanas según la temporada, con descarga en alta resolución.",
    },
    {
      question: "¿Qué diferencia hay entre el highlight y la película?",
      answer:
        "El highlight es una pieza corta y dinámica que resume el día, pensada para compartir. La película sigue el orden cronológico y conserva momentos completos como votos y discursos.",
    },
    {
      question: "¿Se puede contratar solo vídeo?",
      answer: `Sí, desde ${P(ATOMIC_PRICES.bodaVideo)}. Con foto y vídeo juntos (Boda Completa, desde ${P(BODA_COMPLETA.priceNumeric)}) ahorráis ${P(BODA_COMPLETA.savings)} y la coordinación es más sencilla.`,
    },
    {
      question: "¿Grabáis en toda la provincia de Tarragona?",
      answer:
        "Sí, sin coste de desplazamiento: Tarragona, Reus, Salou, Cambrils, Valls, Tortosa y toda la Costa Daurada. También Barcelona y Girona.",
    },
    bookingFaq,
  ],
  posts: ["same-day-edit-boda", "cronograma-boda-hora-a-hora", "a-que-hora-casarse-tarragona"],
  schema: {
    name: "Vídeo de bodas en Tarragona",
    description: "Videografía de bodas en Tarragona y la Costa Daurada: vídeo cinematográfico, highlight y Same Day Edit.",
    serviceType: "Videografía de bodas",
    areaServed: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa"],
  },
}

export const LOCATIONS_ES = { tarragona, barcelona, girona, videoTarragona } as const
