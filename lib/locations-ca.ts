import { ATOMIC_PRICES, BODA_COMPLETA, BUSINESS_INFO, DELIVERABLES as D, PACK_COMPLETO } from "@/lib/config"
import { formatEURProse, formatMoney } from "@/lib/format"
import { getContent } from "@/lib/i18n/content"
import { img, VIDEO_IDS, VIDEO_STILLS, type LocationData, type LocationFaq, type LocationOffer } from "@/lib/locations"

/** Pàgines d'ubicació en català. Imports sempre des de config. */

const c = getContent("ca")
const P = (n: number) => formatEURProse(n)
const money = (n: number) => formatMoney(n, "ca")
const SINCE = `des del ${BUSINESS_INFO.foundedYear}`
const alt = (id: number) => c.portfolio[id]?.alt ?? ""

function priceFaq(city: string, extra = ""): LocationFaq {
  return {
    question: `Quant costa un fotògraf de casaments a ${city}?`,
    answer:
      `La preboda i la postboda comencen en ${P(ATOMIC_PRICES.preboda)} cadascuna. ` +
      `El reportatge de fotografia del casament, des de ${P(ATOMIC_PRICES.bodaFoto)}; el vídeo, des de ${P(ATOMIC_PRICES.bodaVideo)}; ` +
      `i el Casament Complet amb foto i vídeo, des de ${P(BODA_COMPLETA.priceNumeric)} (${P(BODA_COMPLETA.savings)} menys que per separat). ` +
      `El Pack Complet amb preboda, foto casament, vídeo casament, Same Day Edit i postboda surt des de ${P(PACK_COMPLETO.priceNumeric)}.` +
      (extra ? ` ${extra}` : ""),
  }
}

const bookingFaq: LocationFaq = {
  question: "Amb quanta antelació cal reservar?",
  answer: `El més habitual és reservar entre ${D.bookingMonthsMin} i ${D.bookingMonthsMax} mesos abans. Per al 2027 i el 2028 ja hi ha dates tancades en temporada alta (de maig a octubre), així que val la pena preguntar com més aviat millor. La data queda reservada amb una paga i senyal del ${D.depositPercent} %.`,
}

const deliveryFaq: LocationFaq = {
  question: "Quan rebem les fotos?",
  answer: `En les primeres ${D.previewHours} hores us envio una primera selecció de 30–50 fotos perquè les pugueu compartir. La galeria completa (${D.photosWedding}+ fotos editades) arriba en ${D.galleryWeeksMin}–${D.galleryWeeksMax} setmanes.`,
}

function photoOffers(city: string, t: [string, string, string]): LocationOffer[] {
  return [
    { name: `Preboda a ${city}`, text: t[0], price: money(ATOMIC_PRICES.preboda), message: c.whatsapp.preboda },
    { name: `Casament Complet a ${city}`, text: t[1], price: money(BODA_COMPLETA.priceNumeric), featured: true, message: c.whatsapp.bodaCompleta },
    { name: `Postboda a ${city}`, text: t[2], price: money(ATOMIC_PRICES.postboda), message: c.whatsapp.postboda },
  ]
}

const DAY = `Tot el dia (${D.coverageHours} h o més)`
const DELIVER = `Foto i vídeo, ${D.photosWedding}+ fotos editades i highlight.`

const tarragona: LocationData = {
  key: "tarragona",
  lang: "ca",
  slug: "ca/fotograf-casaments-tarragona",
  city: "Tarragona",
  metaTitle: "Fotògraf de Casaments a Tarragona: Preus i Llocs | Fran Momarch",
  metaDescription: `Fotògraf i videògraf de casaments a Tarragona i la Costa Daurada ${SINCE}. Preboda, casament complet i postboda. Casament Complet des de ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Fotografia i vídeo de casaments a Tarragona, Reus, Salou i Cambrils. Pack Complet des de ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Tarragona i Costa Daurada",
  h1: "Fotògraf de casaments a Tarragona",
  lede: "Tarragona és casa meva. Masies entre vinyes, el Fortí del Rourell, la platja Llarga a la posta de sol: conec la llum de cada lloc i quan arriba.",
  heroImage: img(4).image,
  heroAlt: "Parella al Fortí del Rourell, Tarragona — fotògraf de casaments",
  heroPosition: "50% 35%",
  introTitle: "El vostre casament a Tarragona",
  intro: [
    `Fotografio casaments a Tarragona ${SINCE}. Treballo amb un estil natural i cinematogràfic: us deixo viure el dia i recullo el que passa, sense poses llargues.`,
    "Sé a quina hora entra la llum a l'Amfiteatre Romà, en quin racó del Bosc de la Marquesa es filtra el sol i quant dura la posta a la platja Llarga. Aquest coneixement us estalvia temps el dia del casament.",
    "Dels preparatius a l'últim ball, foto i vídeo amb un sol equip i un sol interlocutor.",
  ],
  introImage: { src: img(11).image, alt: alt(11) },
  portfolioTitle: "Casaments a Tarragona i la Costa Daurada",
  portfolioIds: [4, 2, 8, 10],
  offersTitle: "Serveis a Tarragona",
  offersIntro: "Tarragona, Reus, Salou, Cambrils, Valls i tota la Costa Daurada sense cost de desplaçament.",
  offers: photoOffers("Tarragona", [
    "Sessió de parella de 2-3 hores a l'Amfiteatre Romà, el Bosc de la Marquesa, vinyes del Priorat o la platja Llarga.",
    `${DAY} al Fortí del Rourell, masies del Camp de Tarragona o qualsevol espai de la Costa Daurada. ${DELIVER}`,
    "Sessió sense presses a la platja Llarga, el Balcó del Mediterrani o les cales de l'Ametlla de Mar.",
  ]),
  areasTitle: "On treballo a la província",
  areasText: "Sense cost de desplaçament a tota la província de Tarragona.",
  areas: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa", "Amposta", "Altafulla", "Torredembarra", "Vila-seca", "El Vendrell", "Priorat", "Montblanc"],
  faqs: [
    priceFaq("Tarragona"),
    { question: "Quins espais de casament coneixeu a Tarragona?", answer: "El Fortí del Rourell, a l'Alt Camp, masies com Mas Calvó, espais amb història com la Catedral o el Circ Romà, i cellers del Priorat. Us assessoro sobre la millor hora i els millors racons de cadascun." },
    { question: "Calen permisos per fer fotos a Tarragona?", answer: "Al nucli antic, l'Amfiteatre o la platja del Miracle convé consultar l'Ajuntament si es fan servir trípodes o il·luminació. A les masies i espais privats el permís hi és inclòs. Si cal, el gestiono jo." },
    { question: "Cobriu Reus, Salou, Cambrils i rodalia?", answer: "Sí, sense cost de desplaçament: Reus, Salou, Cambrils, Valls, Tortosa, Altafulla, Torredembarra, Vila-seca i la resta de la província. També treballo a Barcelona, Girona i Lleida." },
    { question: "Quina és la millor hora de llum a Tarragona?", answer: "L'última hora de sol. Al juny i juliol, cap a les 20:45; al maig i l'agost, des de les 20:15; al setembre, cap a les 19:30, i a l'octubre, cap a les 18:40. Per al mar, la posta des del Balcó del Mediterrani o la platja Llarga. A les masies amb arbreda, la llum filtrada del migdia també funciona." },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Fotografia i vídeo de casaments a Tarragona",
    description: "Fotografia i videografia de casaments a Tarragona i la Costa Daurada: preboda, casament complet, Same Day Edit i postboda.",
    serviceType: "Fotografia de casaments",
    areaServed: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa"],
  },
}

const barcelona: LocationData = {
  key: "barcelona",
  lang: "ca",
  slug: "ca/fotograf-casaments-barcelona",
  city: "Barcelona",
  metaTitle: "Fotògraf de Casaments a Barcelona | Fran Momarch — Foto i Vídeo",
  metaDescription: `Fotògraf i videògraf de casaments a Barcelona ${SINCE}. Preboda, casament complet i postboda. Desplaçament inclòs. Casament Complet des de ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Fotografia i vídeo de casaments a Barcelona, el Penedès i el Maresme. Pack Complet des de ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Barcelona i província",
  h1: "Fotògraf de casaments a Barcelona",
  lede: "Masies del Penedès, finques davant del mar al Maresme i la ciutat com a escenari. El desplaçament des de Tarragona hi és inclòs.",
  heroImage: "/images/barcelona/hero-boda-barcelona.jpg",
  heroAlt: "Casament a Barcelona — fotògraf de casaments Fran Momarch",
  introTitle: "El vostre casament a Barcelona",
  intro: [
    `Fotografio casaments a Catalunya ${SINCE}, i Barcelona és un dels llocs on més treballo. Estil natural i cinematogràfic, sense poses llargues.`,
    "M'adapto a cada espai: una masia al Penedès demana una altra llum i un altre ritme que un hotel a la ciutat o una finca al Maresme.",
    "Foto i vídeo amb un sol equip, dels preparatius a l'últim ball.",
  ],
  introImage: { src: img(7).image, alt: alt(7) },
  portfolioTitle: "Casaments a Barcelona i Girona",
  portfolioIds: [5, 7, 3, 6],
  offersTitle: "Serveis a Barcelona",
  offersIntro: "Desplaçament a Barcelona i província inclòs en tots els serveis.",
  offers: photoOffers("Barcelona", [
    "Sessió de parella de 2-3 hores al Gòtic, el Parc de la Ciutadella, les platges del Maresme o el racó que us representi.",
    `${DAY} a masies del Penedès, Can Ribas o qualsevol espai de Barcelona. ${DELIVER}`,
    "Montjuïc a la posta de sol, les cales del Garraf, vinyes del Penedès o el modernisme de l'Eixample.",
  ]),
  areasTitle: "On treballo a Barcelona",
  areasText: "Sense cost de desplaçament a tota la província.",
  areas: ["Barcelona", "Penedès", "Maresme", "Garraf", "Sitges", "Vallès", "Baix Llobregat", "Montserrat"],
  faqs: [
    priceFaq("Barcelona", "El desplaçament des de Tarragona hi és inclòs."),
    { question: "Quins espais de casament coneixeu a Barcelona?", answer: "Masies com Mas Rodó, a Mediona, Torre Marimon o Can Ribas, finques amb vistes al mar al Maresme, espais urbans com el Palau de Pedralbes i caves del Penedès. Us assessoro sobre la millor hora i els racons de cadascun." },
    { question: "Calen permisos per fer fotos a Barcelona?", answer: "En espais públics com el Park Güell, la Barceloneta o el Born convé demanar permís a l'Ajuntament si es fan servir trípodes o il·luminació. A les masies i espais privats hi és inclòs. Si cal, el gestiono jo." },
    { question: "Cobreu desplaçament de Tarragona a Barcelona?", answer: "No. Barcelona i tota la província hi són incloses: Maresme, Vallès, Baix Llobregat, Penedès i Garraf." },
    { question: "Quina és la millor hora de llum a Barcelona?", answer: "L'última hora de sol. Al juny i juliol, cap a les 20:45; al maig i l'agost, des de les 20:15; al setembre, cap a les 19:30, i a l'octubre, cap a les 18:40. Per a platja o vistes al mar, la posta de sol. En jardins i masies amb arbreda, la llum filtrada del migdia també funciona." },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Fotografia i vídeo de casaments a Barcelona",
    description: "Fotografia i videografia de casaments a Barcelona i província: preboda, casament complet, Same Day Edit i postboda.",
    serviceType: "Fotografia de casaments",
    areaServed: ["Barcelona", "Penedès", "Maresme", "Garraf", "Vallès"],
  },
}

const girona: LocationData = {
  key: "girona",
  lang: "ca",
  slug: "ca/fotograf-casaments-girona",
  city: "Girona",
  metaTitle: "Fotògraf de Casaments a Girona | Fran Momarch — Foto i Vídeo",
  metaDescription: `Fotògraf i videògraf de casaments a Girona i la Costa Brava ${SINCE}. Preboda, casament complet i postboda. Desplaçament inclòs. Casament Complet des de ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Fotografia i vídeo de casaments a Girona, l'Empordà i la Costa Brava. Pack Complet des de ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Girona, Empordà i Costa Brava",
  h1: "Fotògraf de casaments a Girona",
  lede: "Masies entre boscos, cales de la Costa Brava i el Barri Vell sobre l'Onyar. El desplaçament hi és inclòs.",
  heroImage: img(1).image,
  heroAlt: "Parella amb el ram al bosc de Can Riera de la Pineda, Girona",
  heroPosition: "50% 30%",
  introTitle: "El vostre casament a Girona",
  intro: [
    `Fotografio casaments a Catalunya ${SINCE}. A Girona he treballat en masies com Can Riera de la Pineda, en espais davant del mar a Begur i Cadaqués i al nucli antic.`,
    "Saber on cau la llum a cada hora i quins racons funcionen a cada finca es nota a les fotos i en el temps que passeu amb els convidats.",
    "Foto i vídeo amb un sol equip, dels preparatius a l'últim ball.",
  ],
  introImage: { src: img(12).image, alt: alt(12) },
  portfolioTitle: "Casaments a Girona",
  portfolioIds: [1, 6, 9, 3],
  offersTitle: "Serveis a Girona",
  offersIntro: "Girona, Costa Brava, Empordà, Garrotxa i tota la província sense cost de desplaçament.",
  offers: photoOffers("Girona", [
    "Sessió de parella de 2-3 hores al Barri Vell vora l'Onyar, la Devesa, cales de Begur o masies de l'Empordà.",
    `${DAY} a Can Riera de la Pineda, Mas Torroella, Castell d'Empordà o espais davant del mar. ${DELIVER}`,
    "Cales de la Costa Brava, pobles del Baix Empordà, boscos de la Garrotxa o els volcans d'Olot.",
  ]),
  areasTitle: "On treballo a Girona",
  areasText: "Sense cost de desplaçament a tota la província.",
  areas: ["Girona", "Costa Brava", "Empordà", "Begur", "Cadaqués", "Calella de Palafrugell", "Garrotxa", "Olot"],
  faqs: [
    priceFaq("Girona", "El desplaçament a Girona hi és inclòs."),
    { question: "Quins espais de casament coneixeu a Girona?", answer: "Masies com Can Riera de la Pineda, Mas Torroella o Castell d'Empordà, espais davant del mar a Cadaqués, Begur o Calella de Palafrugell, i el nucli antic amb la Catedral i les cases de l'Onyar. Us assessoro sobre les millors localitzacions." },
    { question: "Calen permisos per fer fotos a Girona?", answer: "Al Barri Vell, la Devesa o el Parc Natural del Cap de Creus convé consultar si es fa servir il·luminació professional. A les masies i espais privats hi és inclòs. Si cal, el gestiono jo." },
    { question: "Cobreu desplaçament de Tarragona a Girona?", answer: "No. Girona i tota la província hi són incloses: Costa Brava, Empordà, Garrotxa i Gironès." },
    { question: "Quina és la millor hora de llum a Girona?", answer: "L'última hora de sol. Al juny i juliol, cap a les 20:45; al maig i l'agost, des de les 20:15; al setembre, cap a les 19:30, i a l'octubre, cap a les 18:40. A les masies entre boscos, com Can Riera de la Pineda, la llum de primera hora de la tarda és la més bonica." },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Fotografia i vídeo de casaments a Girona",
    description: "Fotografia i videografia de casaments a Girona, l'Empordà i la Costa Brava: preboda, casament complet, Same Day Edit i postboda.",
    serviceType: "Fotografia de casaments",
    areaServed: ["Girona", "Costa Brava", "Empordà", "Garrotxa"],
  },
}

const videoTarragona: LocationData = {
  key: "videoTarragona",
  lang: "ca",
  slug: "ca/video-casaments-tarragona",
  city: "Tarragona",
  metaTitle: "Vídeo de Casaments a Tarragona | Videògraf · Fran Momarch",
  metaDescription: `Videògraf de casaments a Tarragona ${SINCE}: vídeo cinematogràfic, highlight i Same Day Edit. Vídeo de casament des de ${P(ATOMIC_PRICES.bodaVideo)}.`,
  ogDescription: "Vídeo de casaments a Tarragona i la Costa Daurada: Same Day Edit, highlight i vídeo cinematogràfic.",
  eyebrow: "Vídeo · Tarragona i Costa Daurada",
  h1: "Vídeo de casaments a Tarragona",
  lede: "La veu que es trenca als vots, el riure abans del primer ball, el brindis. El vídeo us retorna el so i el moviment del dia.",
  heroImage: VIDEO_STILLS.hero,
  heroVideo: VIDEO_STILLS.heroVideo,
  heroAlt: "La núvia al costat del seu vestit en un saló antic, pla d’un vídeo de casament",
  heroPosition: "55% 50%",
  introTitle: "Vídeo cinematogràfic, no vídeo-reportatge",
  intro: [
    `Soc videògraf de casaments a Tarragona i la Costa Daurada ${SINCE}. Cada peça porta correcció de color, àudio net i un muntatge que respecta el ritme real del dia, sense recreacions.`,
    `Si contracteu foto i vídeo junts, el Casament Complet costa ${P(BODA_COMPLETA.savings)} menys que per separat i treballem com un sol equip: ningú no es trepitja a la cerimònia.`,
  ],
  introImage: { src: VIDEO_STILLS.intro, alt: "Parella cara a cara, pla d’un vídeo de casament" },
  portfolioTitle: "Escenaris a Tarragona",
  portfolioIds: [4, 2, 8, 10],
  videosTitle: "Mireu com queda",
  videos: [
    { videoId: VIDEO_IDS.sde, id: "video-same-day-edit", title: "Same Day Edit de casament", caption: "Same Day Edit muntat durant el casament i projectat la mateixa nit." },
    { videoId: VIDEO_IDS.ceremonia, id: "video-ceremonia", title: "Cerimònia de casament editada", caption: "Cerimònia completa editada, amb els vots i l'àudio net." },
  ],
  offersTitle: "Formats de vídeo",
  offersIntro: "Només vídeo, Same Day Edit com a extra o foto i vídeo junts.",
  offers: [
    { name: "Vídeo de casament", text: `Tot el dia, amb un highlight de ${D.highlightMinutesMin}-${D.highlightMinutesMax} minuts per compartir i la pel·lícula del casament amb vots i parlaments.`, price: money(ATOMIC_PRICES.bodaVideo), message: c.whatsapp.bodaVideo },
    { name: "Casament Complet", text: `Foto i vídeo amb un sol equip, ${D.photosWedding}+ fotos editades i highlight. ${P(BODA_COMPLETA.savings)} menys que contractar-los per separat.`, price: money(BODA_COMPLETA.priceNumeric), featured: true, message: c.whatsapp.bodaCompleta },
    { name: "Same Day Edit", text: "Muntatge d'uns minuts editat durant el casament i projectat al banquet. S'afegeix a qualsevol cobertura de vídeo.", price: money(ATOMIC_PRICES.sameDayEdit), message: c.whatsapp.sameDayEdit },
  ],
  areasTitle: "On gravo",
  areasText: "Sense cost de desplaçament a la província de Tarragona. També Barcelona i Girona.",
  areas: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa", "Barcelona", "Girona"],
  faqs: [
    { question: "Quant dura el vídeo del casament?", answer: `El highlight dura ${D.highlightMinutesMin}-${D.highlightMinutesMax} minuts i el Same Day Edit, uns minuts. La pel·lícula del casament és més llarga i conserva vots i parlaments sencers. La durada s'acorda abans del casament.` },
    { question: "Quan s'entrega el vídeo?", answer: "El Same Day Edit, la mateixa nit del casament. El highlight i la pel·lícula, entre 8 i 12 setmanes segons la temporada, amb descàrrega en alta resolució." },
    { question: "Quina diferència hi ha entre el highlight i la pel·lícula?", answer: "El highlight és una peça curta i dinàmica que resumeix el dia, pensada per compartir. La pel·lícula segueix l'ordre cronològic i conserva moments sencers com els vots i els parlaments." },
    { question: "Es pot contractar només vídeo?", answer: `Sí, des de ${P(ATOMIC_PRICES.bodaVideo)}. Amb foto i vídeo junts (Casament Complet, des de ${P(BODA_COMPLETA.priceNumeric)}) estalvieu ${P(BODA_COMPLETA.savings)} i la coordinació és més senzilla.` },
    { question: "Graveu a tota la província de Tarragona?", answer: "Sí, sense cost de desplaçament: Tarragona, Reus, Salou, Cambrils, Valls, Tortosa i tota la Costa Daurada. També Barcelona i Girona." },
    bookingFaq,
  ],
  schema: {
    name: "Vídeo de casaments a Tarragona",
    description: "Videografia de casaments a Tarragona i la Costa Daurada: vídeo cinematogràfic, highlight i Same Day Edit.",
    serviceType: "Videografia de casaments",
    areaServed: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa"],
  },
}

export const LOCATIONS_CA = { tarragona, barcelona, girona, videoTarragona } as const
