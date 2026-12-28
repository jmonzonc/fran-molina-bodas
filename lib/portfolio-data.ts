import type { Framing } from "@/lib/framing"

/**
 * Fotos de las páginas de ubicación, que las eligen por id. El portfolio y la
 * galería de la home salen de Supabase (lib/published-photos.ts) y se
 * gestionan desde /admin.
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
  framing?: Framing | null
  /** Versión de sus copias en varios anchos (lib/photo-sizes.ts); 0 si no tiene. */
  copies?: number
}

/** Tarjeta de un evento en /portfolio. Sin href, sus fotos se abren en el visor. */
export interface EventCard {
  id: string
  category: Category
  title: string
  area: string
  count: number
  cover: GalleryItem
  href?: string
  photos?: GalleryItem[]
}

/**
 * Copia de los eventos iniciales para cuando la base de datos no responde al
 * compilar. Lo que se ve en la web se gestiona desde /admin.
 */
export const FALLBACK_EVENTS: { id: string; category: Category; venue?: string; area: string; photoIds: number[] }[] = [
  { id: "can-riera", category: "Boda", venue: "Can Riera de la Pineda", area: "Girona", photoIds: [1, 6] },
  { id: "el-rourell", category: "Boda", venue: "El Rourell", area: "Tarragona", photoIds: [4, 11] },
  { id: "marquesa", category: "Postboda", venue: "Bosque de la Marquesa", area: "Tarragona", photoIds: [2] },
  { id: "preboda-girona", category: "Preboda", area: "Girona", photoIds: [3, 12] },
  { id: "castelladral", category: "Boda", venue: "Castelladral", area: "Barcelona", photoIds: [5] },
  { id: "playa", category: "Postboda", venue: "Playa", area: "Tarragona", photoIds: [8, 10] },
  { id: "preboda-barcelona", category: "Preboda", area: "Barcelona", photoIds: [7] },
  { id: "boda-girona", category: "Boda", area: "Girona", photoIds: [9] },
]

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 1,
    category: "Boda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_09_27%20BODA%20BERTA&SANTI%20006384.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDlfMjcgQk9EQSBCRVJUQSZTQU5USSAwMDYzODQuSlBHIiwiaWF0IjoxNzc0MzgwMDcwLCJleHAiOjIwODk3NDAwNzB9.Qysf3DS2sKpoW13L03lk5vRWkU7yrM9W31ddpWk5Ru0",
    title: "Fotógrafo de boda en Girona — Can Riera de la Pineda",
    description: "Un día para recordar",
    alt: "Pareja junto con el ramo en el bosque en Girona",
  },
  {
    id: 2,
    category: "Postboda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/post4.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzL3Bvc3Q0LkpQRyIsImlhdCI6MTc3NDMwNTU0MywiZXhwIjoyMDg5NjY1NTQzfQ.4oRVCzXJTN7l8tAuD5v-BdzwdzPGAJ8COD0JMpAIUy0",
    title: "Fotógrafo de boda en Tarragona — Bosque de la Marquesa",
    description: "El amor es para siempre",
    alt: "Sesión de postboda en el Bosque de la Marquesa, recuerdos junto al mar",
  },
  {
    id: 3,
    category: "Preboda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/_A741341.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzL19BNzQxMzQxLkpQRyIsImlhdCI6MTc3NDM4MTg3NywiZXhwIjoyMDg5NzQxODc3fQ.eWNd6VGQehmbQoHwq4dUz7n32J4ojQZEiuuozbpV6J8",
    title: "Fotógrafo de boda en Girona — Preboda en la naturaleza",
    description: "Tranquilidad en pareja",
    alt: "Sesión de preboda en Girona con pareja enamorada en la naturaleza",
  },
  {
    id: 4,
    category: "Boda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_05_10_ANGELA&ANGEL%202081.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDVfMTBfQU5HRUxBJkFOR0VMIDIwODEuSlBHIiwiaWF0IjoxNzc0MzA0MzgxLCJleHAiOjIwODk2NjQzODF9.BlvlBjCPkwHh80JfMZlQlB-ASsnK0kfHhe0tYM2wgHA",
    title: "Fotógrafo de boda en Tarragona — El Rourell",
    description: "Amor mediterráneo",
    alt: "Pareja enamorada en Fortí del Rourell - Fran Momarch",
  },
  {
    id: 5,
    category: "Boda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/1.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzEuSlBHIiwiaWF0IjoxNzc0MzgwMzI0LCJleHAiOjIwODk3NDAzMjR9.I5suMDUXQUM4GkX5TDRsbrmN0Z9DXXa3wzN2WjrgHCI",
    title: "Fotógrafo de boda en Barcelona — Castelladral",
    description: "Ramo de novia",
    alt: "La novia y el ramo, Castelladral, Barcelona",
  },
  {
    id: 6,
    category: "Boda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_09_27%20BODA%20BERTA&SANTI%20006030.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDlfMjcgQk9EQSBCRVJUQSZTQU5USSAwMDYwMzAuSlBHIiwiaWF0IjoxNzc0MzgwMDU3LCJleHAiOjIwODk3NDAwNTd9.sPL31GapjedhVsHE3t-NvbVIPb1bRqEhknvrs-Vsgt4",
    title: "Fotógrafo de boda en Girona — Celebración",
    description: "Mejor con amigos",
    alt: "Celebrando juntos en Can Riera de la Pineda, Girona",
  },
  {
    id: 7,
    category: "Preboda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/AN4A5940.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzL0FONEE1OTQwLkpQRyIsImlhdCI6MTc3NDM4MDI1OSwiZXhwIjoyMDg5NzQwMjU5fQ.-BgV8OUWYqlnNJfwpaK467zNhcDwsWfvBvCvxD1NZYs",
    title: "Fotógrafo de boda en Barcelona — Preboda",
    description: "Momentos románticos",
    alt: "Preboda romántica en Barcelona, sesión de fotos para parejas",
  },
  {
    id: 8,
    category: "Postboda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/4.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzQuSlBHIiwiaWF0IjoxNzc1NjcxNzMyLCJleHAiOjIwOTEwMzE3MzJ9.DTiLk2R8b7k683nZxbOOI2LjV2yeDNQjkuDJPApZRhM",
    title: "Fotógrafo de boda en Tarragona — Playa",
    description: "Recuerdos junto al mar",
    alt: "Sesión de postboda junto al mar, Tarragona",
  },
  {
    id: 9,
    category: "Boda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/01.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzAxLkpQRyIsImlhdCI6MTc3NDM3OTk3MiwiZXhwIjoyMDg5NzM5OTcyfQ.M4cDRSp2dVKMnBXHJ08gnN2kpmh9epipGm6_XBTAAfw",
    title: "Fotógrafo de boda en Girona — Llegada",
    description: "El comienzo",
    alt: "Pareja entrando en la ceremonia en una motocicleta",
  },
  {
    id: 10,
    category: "Postboda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2%20(1).JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIgKDEpLkpQRyIsImlhdCI6MTc3NDM4MDM3NCwiZXhwIjoyMDg5NzQwMzc0fQ.ZsEnvq5fFdUxTKP-Qt1veSYYkp_u9J2WKSya0tO23nU",
    title: "Fotógrafo de boda en Tarragona — Atardecer",
    description: "Recuerdos en la playa",
    alt: "Sesión de postboda al atardecer, Tarragona",
  },
  {
    id: 11,
    category: "Boda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_05_10_ANGELA&ANGEL%203052.JPG?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDVfMTBfQU5HRUxBJkFOR0VMIDMwNTIuSlBHIiwiaWF0IjoxNzc0MzA0MzIxLCJleHAiOjIwODk2NjQzMjF9.zMzWlycmSOG_GOv-QFS0vHzyO7oBiJiVnDrcL5_s-Uo",
    title: "Fotógrafo de boda en Tarragona — El Rourell, pareja",
    description: "Momento especial",
    alt: "Momento íntimo en pareja, Tarragona",
  },
  {
    id: 12,
    category: "Preboda",
    image:
      "https://clmmicwprzdhnkbeczoi.supabase.co/storage/v1/object/sign/Web's%20components/2025_09_27%20BODA%20BERTA&SANTI%20008629.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9iZjI4ZmRhYS05MDQzLTQ1NDQtODIzNy1kZjI4MmYxYTBkMzEiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJXZWIncyBjb21wb25lbnRzLzIwMjVfMDlfMjcgQk9EQSBCRVJUQSZTQU5USSAwMDg2MjkuanBnIiwiaWF0IjoxNzc0MzgwMDgzLCJleHAiOjIwODk3NDAwODN9.otGhnz3pnGU0hihAJH8NBH6CBac4buPdz9NLKrV14G8",
    title: "Fotógrafo de boda en Girona — Preboda en pareja",
    description: "Nuevo capítulo",
    alt: "Sesión preboda en Girona",
  },
]

export function portfolioById(ids: number[]): PortfolioItem[] {
  return ids
    .map((id) => PORTFOLIO_ITEMS.find((item) => item.id === id))
    .filter((item): item is PortfolioItem => Boolean(item))
}
