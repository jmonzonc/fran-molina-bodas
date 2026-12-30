import { ATOMIC_PRICES, BODA_COMPLETA, BUSINESS_INFO, DELIVERABLES as D, PACK_COMPLETO } from "@/lib/config"
import { formatMoney } from "@/lib/format"
import { getContent } from "@/lib/i18n/content"
import { img, VIDEO_IDS, VIDEO_STILLS, type LocationData, type LocationFaq, type LocationOffer } from "@/lib/locations"

/** Location pages in English. Prices always from config. */

const c = getContent("en")
const P = (n: number) => formatMoney(n, "en")
const SINCE = `since ${BUSINESS_INFO.foundedYear}`
const alt = (id: number) => c.portfolio[id]?.alt ?? ""

function priceFaq(city: string, extra = ""): LocationFaq {
  return {
    question: `How much does a wedding photographer in ${city} cost?`,
    answer:
      `Engagement and post-wedding sessions start at ${P(ATOMIC_PRICES.preboda)} each. ` +
      `Wedding photography starts at ${P(ATOMIC_PRICES.bodaFoto)}, the wedding film at ${P(ATOMIC_PRICES.bodaVideo)}, ` +
      `and the Full Wedding with photo and film at ${P(BODA_COMPLETA.priceNumeric)} (${P(BODA_COMPLETA.savings)} less than booking them separately). ` +
      `The Complete Package with engagement session, wedding photo, wedding film, Same Day Edit and post-wedding session starts at ${P(PACK_COMPLETO.priceNumeric)}.` +
      (extra ? ` ${extra}` : ""),
  }
}

const bookingFaq: LocationFaq = {
  question: "How far in advance should we book?",
  answer: `Most couples book ${D.bookingMonthsMin} to ${D.bookingMonthsMax} months ahead. Some high-season dates (May to October) in 2027 and 2028 are already taken, so it pays to ask early. A ${D.depositPercent}% deposit secures your date.`,
}

const deliveryFaq: LocationFaq = {
  question: "When do we get our photos?",
  answer: `Within ${D.previewHours} hours I send you a first selection of 30–50 photos to share. The full gallery (${D.photosWedding}+ edited photos) arrives in ${D.galleryWeeksMin}–${D.galleryWeeksMax} weeks.`,
}

function photoOffers(city: string, t: [string, string, string]): LocationOffer[] {
  return [
    { name: `Engagement session in ${city}`, text: t[0], price: P(ATOMIC_PRICES.preboda), message: c.whatsapp.preboda },
    { name: `Full Wedding in ${city}`, text: t[1], price: P(BODA_COMPLETA.priceNumeric), featured: true, message: c.whatsapp.bodaCompleta },
    { name: `Post-wedding session in ${city}`, text: t[2], price: P(ATOMIC_PRICES.postboda), message: c.whatsapp.postboda },
  ]
}

const DAY = `Full-day coverage (${D.coverageHours} h or more)`
const DELIVER = `Photo and film, ${D.photosWedding}+ edited photos and a highlight film.`

const tarragona: LocationData = {
  key: "tarragona",
  lang: "en",
  slug: "en/wedding-photographer-tarragona",
  city: "Tarragona",
  metaTitle: "Wedding Photographer in Tarragona: Prices & Venues | Fran Momarch",
  metaDescription: `Wedding photographer and videographer in Tarragona and the Costa Daurada ${SINCE}. Engagement, full wedding and post-wedding sessions. Full Wedding from ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Wedding photography and film in Tarragona, Reus, Salou and Cambrils. Complete Package from ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Tarragona and Costa Daurada",
  h1: "Wedding photographer in Tarragona",
  lede: "Tarragona is my home base. Vineyard masias, the Fortí del Rourell, Platja Llarga at sunset: I know the light at each place and when it arrives.",
  heroImage: img(4).image,
  heroAlt: "Couple at Fortí del Rourell, Tarragona — wedding photographer",
  heroPosition: "50% 35%",
  introTitle: "Your wedding in Tarragona",
  intro: [
    `I have photographed weddings in Tarragona ${SINCE}. My style is natural and cinematic: you enjoy the day and I record what happens, without long posed sessions.`,
    "I know when the light reaches the Roman Amphitheatre, which corner of the Bosc de la Marquesa catches the sun and how long sunset lasts on Platja Llarga. That saves you time on the day.",
    "From getting ready to the last dance, photo and film by one team with one point of contact.",
  ],
  introImage: { src: img(11).image, alt: alt(11) },
  portfolioTitle: "Weddings in Tarragona and the Costa Daurada",
  portfolioIds: [4, 2, 8, 10],
  offersTitle: "Services in Tarragona",
  offersIntro: "Tarragona, Reus, Salou, Cambrils, Valls and the whole Costa Daurada with no travel fee.",
  offers: photoOffers("Tarragona", [
    "A 2–3 hour couple session at the Roman Amphitheatre, the Bosc de la Marquesa, Priorat vineyards or Platja Llarga.",
    `${DAY} at the Fortí del Rourell, masias in the Camp de Tarragona or any venue on the Costa Daurada. ${DELIVER}`,
    "An unhurried session on Platja Llarga, the Balcó del Mediterrani or the coves of l'Ametlla de Mar.",
  ]),
  areasTitle: "Where I work in the province",
  areasText: "No travel fee anywhere in the province of Tarragona.",
  areas: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa", "Amposta", "Altafulla", "Torredembarra", "Vila-seca", "El Vendrell", "Priorat", "Montblanc"],
  faqs: [
    priceFaq("Tarragona"),
    { question: "Which wedding venues do you know in Tarragona?", answer: "The Fortí del Rourell in the Alt Camp, masias such as Mas Calvó, historic settings such as the Cathedral and the Roman Circus, and wineries in the Priorat. I can advise you on the best time and spots at each one." },
    { question: "Do we need permits for photos in Tarragona?", answer: "In the old town, the Amphitheatre or Miracle beach it is worth checking with the City Council if tripods or lighting are used. At masias and private venues the permit is included. If one is needed, I handle it." },
    { question: "Do you cover Reus, Salou, Cambrils and the surrounding area?", answer: "Yes, with no travel fee: Reus, Salou, Cambrils, Valls, Tortosa, Altafulla, Torredembarra, Vila-seca and the rest of the province. I also work in Barcelona, Girona and Lleida." },
    { question: "When is the best light in Tarragona?", answer: "The last hour of sun. In June and July, from around 20:45; in May and August, from 20:15; in September, from around 19:30; and in October, from around 18:40. By the sea, sunset from the Balcó del Mediterrani or Platja Llarga. At tree-lined masias, filtered midday light also works well." },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Wedding photography and film in Tarragona",
    description: "Wedding photography and videography in Tarragona and the Costa Daurada: engagement session, full wedding, Same Day Edit and post-wedding session.",
    serviceType: "Wedding photography",
    areaServed: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa"],
  },
}

const barcelona: LocationData = {
  key: "barcelona",
  lang: "en",
  slug: "en/wedding-photographer-barcelona",
  city: "Barcelona",
  metaTitle: "Wedding Photographer in Barcelona | Fran Momarch — Photo & Film",
  metaDescription: `Wedding photographer and videographer in Barcelona ${SINCE}. Engagement, full wedding and post-wedding sessions. Travel included. Full Wedding from ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Wedding photography and film in Barcelona, the Penedès and the Maresme. Complete Package from ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Barcelona and province",
  h1: "Wedding photographer in Barcelona",
  lede: "Penedès masias, seafront estates in the Maresme and the city itself as a backdrop. Travel from Tarragona is included.",
  heroImage: "/images/barcelona/hero-boda-barcelona.jpg",
  heroAlt: "Wedding in Barcelona — wedding photographer Fran Momarch",
  introTitle: "Your wedding in Barcelona",
  intro: [
    `I have photographed weddings in Catalonia ${SINCE}, and Barcelona is one of the places I work most. Natural, cinematic style, without long posed sessions.`,
    "I adapt to each venue: a masia in the Penedès needs different light and a different pace from a city hotel or an estate in the Maresme.",
    "Photo and film by one team, from getting ready to the last dance.",
  ],
  introImage: { src: img(7).image, alt: alt(7) },
  portfolioTitle: "Weddings in Barcelona and Girona",
  portfolioIds: [5, 7, 3, 6],
  offersTitle: "Services in Barcelona",
  offersIntro: "Travel to Barcelona and the province is included in every service.",
  offers: photoOffers("Barcelona", [
    "A 2–3 hour couple session in the Gothic Quarter, Parc de la Ciutadella, the Maresme beaches or a place that means something to you.",
    `${DAY} at Penedès masias, Can Ribas or any venue in Barcelona. ${DELIVER}`,
    "Montjuïc at sunset, the coves of the Garraf, Penedès vineyards or the modernist Eixample.",
  ]),
  areasTitle: "Where I work in Barcelona",
  areasText: "No travel fee anywhere in the province.",
  areas: ["Barcelona", "Penedès", "Maresme", "Garraf", "Sitges", "Vallès", "Baix Llobregat", "Montserrat"],
  faqs: [
    priceFaq("Barcelona", "Travel from Tarragona is included."),
    { question: "Which wedding venues do you know in Barcelona?", answer: "Masias such as Mas Rodó in Mediona, Torre Marimon and Can Ribas, sea-view estates in the Maresme, city venues such as the Palau de Pedralbes, and cava estates in the Penedès. I can advise you on the best time and spots at each one." },
    { question: "Do we need permits for photos in Barcelona?", answer: "In public places such as Park Güell, Barceloneta or El Born it is worth requesting City Council permission if tripods or lighting are used. At masias and private venues it is included. If one is needed, I handle it." },
    { question: "Do you charge travel from Tarragona to Barcelona?", answer: "No. Barcelona and the whole province are included: Maresme, Vallès, Baix Llobregat, Penedès and Garraf." },
    { question: "When is the best light in Barcelona?", answer: "The last hour of sun. In June and July, from around 20:45; in May and August, from 20:15; in September, from around 19:30; and in October, from around 18:40. For beach or sea views, sunset. In gardens and tree-lined masias, filtered midday light also works well." },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Wedding photography and film in Barcelona",
    description: "Wedding photography and videography in Barcelona and its province: engagement session, full wedding, Same Day Edit and post-wedding session.",
    serviceType: "Wedding photography",
    areaServed: ["Barcelona", "Penedès", "Maresme", "Garraf", "Vallès"],
  },
}

const girona: LocationData = {
  key: "girona",
  lang: "en",
  slug: "en/wedding-photographer-girona",
  city: "Girona",
  metaTitle: "Wedding Photographer in Girona | Fran Momarch — Photo & Film",
  metaDescription: `Wedding photographer and videographer in Girona and the Costa Brava ${SINCE}. Engagement, full wedding and post-wedding sessions. Travel included. Full Wedding from ${P(BODA_COMPLETA.priceNumeric)}.`,
  ogDescription: `Wedding photography and film in Girona, the Empordà and the Costa Brava. Complete Package from ${P(PACK_COMPLETO.priceNumeric)}.`,
  eyebrow: "Girona, Empordà and Costa Brava",
  h1: "Wedding photographer in Girona",
  lede: "Masias among the woods, Costa Brava coves and the old town above the Onyar. Travel is included.",
  heroImage: img(1).image,
  heroAlt: "Couple with bouquet in the woods at Can Riera de la Pineda, Girona",
  heroPosition: "50% 30%",
  introTitle: "Your wedding in Girona",
  intro: [
    `I have photographed weddings in Catalonia ${SINCE}. In Girona I have worked at masias such as Can Riera de la Pineda, at seafront venues in Begur and Cadaqués, and in the old town.`,
    "Knowing where the light falls at each hour and which corners work at each estate shows in the photos and in the time you get to spend with your guests.",
    "Photo and film by one team, from getting ready to the last dance.",
  ],
  introImage: { src: img(12).image, alt: alt(12) },
  portfolioTitle: "Weddings in Girona",
  portfolioIds: [1, 6, 9, 3],
  offersTitle: "Services in Girona",
  offersIntro: "Girona, Costa Brava, Empordà, Garrotxa and the whole province with no travel fee.",
  offers: photoOffers("Girona", [
    "A 2–3 hour couple session in the old town by the Onyar, La Devesa park, the coves of Begur or Empordà masias.",
    `${DAY} at Can Riera de la Pineda, Mas Torroella, Castell d'Empordà or seafront venues. ${DELIVER}`,
    "Costa Brava coves, villages of the Baix Empordà, the Garrotxa woods or the volcanoes of Olot.",
  ]),
  areasTitle: "Where I work in Girona",
  areasText: "No travel fee anywhere in the province.",
  areas: ["Girona", "Costa Brava", "Empordà", "Begur", "Cadaqués", "Calella de Palafrugell", "Garrotxa", "Olot"],
  faqs: [
    priceFaq("Girona", "Travel to Girona is included."),
    { question: "Which wedding venues do you know in Girona?", answer: "Masias such as Can Riera de la Pineda, Mas Torroella and Castell d'Empordà, seafront venues in Cadaqués, Begur and Calella de Palafrugell, and the old town with the Cathedral and the houses on the Onyar. I can advise you on the best locations." },
    { question: "Do we need permits for photos in Girona?", answer: "In the old town, La Devesa or the Cap de Creus Natural Park it is worth checking first if professional lighting is used. At masias and private venues it is included. If one is needed, I handle it." },
    { question: "Do you charge travel from Tarragona to Girona?", answer: "No. Girona and the whole province are included: Costa Brava, Empordà, Garrotxa and Gironès." },
    { question: "When is the best light in Girona?", answer: "The last hour of sun. In June and July, from around 20:45; in May and August, from 20:15; in September, from around 19:30; and in October, from around 18:40. At woodland masias such as Can Riera de la Pineda, early-afternoon light is the most beautiful." },
    deliveryFaq,
    bookingFaq,
  ],
  schema: {
    name: "Wedding photography and film in Girona",
    description: "Wedding photography and videography in Girona, the Empordà and the Costa Brava: engagement session, full wedding, Same Day Edit and post-wedding session.",
    serviceType: "Wedding photography",
    areaServed: ["Girona", "Costa Brava", "Empordà", "Garrotxa"],
  },
}

const videoTarragona: LocationData = {
  key: "videoTarragona",
  lang: "en",
  slug: "en/wedding-videographer-tarragona",
  city: "Tarragona",
  metaTitle: "Wedding Videographer in Tarragona, Spain | Fran Momarch",
  metaDescription: `Wedding videographer in Tarragona ${SINCE}: cinematic wedding film, highlight and Same Day Edit. Wedding film from ${P(ATOMIC_PRICES.bodaVideo)}.`,
  ogDescription: "Wedding films in Tarragona and the Costa Daurada: Same Day Edit, highlight and cinematic film.",
  eyebrow: "Film · Tarragona and Costa Daurada",
  h1: "Wedding videographer in Tarragona",
  lede: "The voice that breaks during the vows, the laugh before the first dance, the toast. Film gives you back the sound and movement of the day.",
  heroImage: VIDEO_STILLS.hero,
  heroVideo: VIDEO_STILLS.heroVideo,
  heroAlt: "The bride beside her dress in an old hall, a still from a wedding film",
  heroPosition: "55% 50%",
  introTitle: "Cinematic film, not a video record",
  intro: [
    `I have filmed weddings in Tarragona and the Costa Daurada ${SINCE}. Every piece gets colour grading, clean audio and an edit that follows the real pace of the day, with nothing staged.`,
    `Book photo and film together and the Full Wedding costs ${P(BODA_COMPLETA.savings)} less than separately, with one team covering the ceremony so nobody gets in anyone's way.`,
  ],
  introImage: { src: VIDEO_STILLS.intro, alt: "Couple face to face, a still from a wedding film" },
  portfolioTitle: "Settings in Tarragona",
  portfolioIds: [4, 2, 8, 10],
  videosTitle: "See how it looks",
  videos: [
    { videoId: VIDEO_IDS.sde, id: "video-same-day-edit", title: "Wedding Same Day Edit", caption: "Same Day Edit cut during the wedding and screened that same night." },
    { videoId: VIDEO_IDS.ceremonia, id: "video-ceremonia", title: "Edited wedding ceremony", caption: "The full ceremony, edited, with the vows and clean audio." },
  ],
  offersTitle: "Film formats",
  offersIntro: "Film only, Same Day Edit as an extra, or photo and film together.",
  offers: [
    { name: "Wedding film", text: `Full-day coverage with a ${D.highlightMinutesMin}–${D.highlightMinutesMax} minute highlight to share and the wedding film with vows and speeches.`, price: P(ATOMIC_PRICES.bodaVideo), message: c.whatsapp.bodaVideo },
    { name: "Full Wedding", text: `Photo and film by one team, ${D.photosWedding}+ edited photos and a highlight film. ${P(BODA_COMPLETA.savings)} less than booking them separately.`, price: P(BODA_COMPLETA.priceNumeric), featured: true, message: c.whatsapp.bodaCompleta },
    { name: "Same Day Edit", text: "A short edit cut during the wedding and screened at the reception. Can be added to any film coverage.", price: P(ATOMIC_PRICES.sameDayEdit), message: c.whatsapp.sameDayEdit },
  ],
  areasTitle: "Where I film",
  areasText: "No travel fee in the province of Tarragona. Barcelona and Girona too.",
  areas: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa", "Barcelona", "Girona"],
  faqs: [
    { question: "How long is the wedding film?", answer: `The highlight runs ${D.highlightMinutesMin}–${D.highlightMinutesMax} minutes and the Same Day Edit a few minutes. The wedding film is longer and keeps the vows and speeches in full. We agree the length before the wedding.` },
    { question: "When is the film delivered?", answer: "The Same Day Edit, on the wedding night. The highlight and the film, in 8 to 12 weeks depending on the season, as a high-resolution download." },
    { question: "What is the difference between the highlight and the film?", answer: "The highlight is a short, dynamic piece that sums up the day, made for sharing. The film follows the day in order and keeps moments such as the vows and speeches in full." },
    { question: "Can we book film only?", answer: `Yes, from ${P(ATOMIC_PRICES.bodaVideo)}. With photo and film together (Full Wedding, from ${P(BODA_COMPLETA.priceNumeric)}) you save ${P(BODA_COMPLETA.savings)} and coordination is simpler.` },
    { question: "Do you film across the province of Tarragona?", answer: "Yes, with no travel fee: Tarragona, Reus, Salou, Cambrils, Valls, Tortosa and the whole Costa Daurada. Barcelona and Girona too." },
    bookingFaq,
  ],
  schema: {
    name: "Wedding film in Tarragona",
    description: "Wedding videography in Tarragona and the Costa Daurada: cinematic film, highlight and Same Day Edit.",
    serviceType: "Wedding videography",
    areaServed: ["Tarragona", "Reus", "Salou", "Cambrils", "Valls", "Tortosa"],
  },
}

export const LOCATIONS_EN = { tarragona, barcelona, girona, videoTarragona } as const
