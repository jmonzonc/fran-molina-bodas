/**
 * Fotos fijas de la galería de la home y de las páginas de ubicación (que
 * eligen sus fotos por id). Las que Fran publica desde /admin están en
 * Supabase (lib/published-photos.ts) y la home las muestra delante.
 *
 * ⚠️  URLs firmadas de Supabase (token en el bundle). Migrar a bucket
 * público y sustituir.
 */
export interface PortfolioItem {
  id: number
  category: Category
  image: string
  title: string
  description: string
  alt: string
}

export type Category = "Preboda" | "Boda" | "Postboda"

/** Foto con los textos ya resueltos en el idioma de la página. */
export interface GalleryItem {
  id: number | string
  category: Category
  image: string
  place: string
  description: string
  alt: string
}

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  { id: 1, category: "Boda", image: "./m/bosque.jpg", title: "", description: "", alt: "" },
  { id: 7, category: "Preboda", image: "./m/montserrat.jpg", title: "", description: "", alt: "" },
  { id: 10, category: "Postboda", image: "./m/orilla.jpg", title: "", description: "", alt: "" },
  { id: 5, category: "Boda", image: "./m/piedra.jpg", title: "", description: "", alt: "" },
  { id: 8, category: "Postboda", image: "./m/playa.jpg", title: "", description: "", alt: "" },
  { id: 2, category: "Postboda", image: "./m/cala.jpg", title: "", description: "", alt: "" },
  { id: 9, category: "Boda", image: "./m/moto.jpg", title: "", description: "", alt: "" },
  { id: 6, category: "Boda", image: "./m/pinos.jpg", title: "", description: "", alt: "" },
]
