import type { ReactNode } from "react"

export interface BlogSection {
  id: string
  title: string
  body: ReactNode
}

export interface BlogFaq {
  question: string
  answer: ReactNode
}

export interface BlogPost {
  slug: string
  /** H1 y titular en los listados. */
  title: string
  metaTitle: string
  description: string
  topic: string
  /** AAAA-MM-DD. updated solo cambia cuando cambia el contenido. */
  published: string
  updated: string
  /** Nombre dentro de public/images/blog, sin ancho ni extensión. */
  image: { name: string; alt: string; position?: string }
  /** Respuesta directa a la búsqueda, antes del desarrollo. */
  answer: ReactNode
  sections: BlogSection[]
  /** Dudas que el texto no resuelve o que se buscan tal cual. */
  faqs: BlogFaq[]
  cta: { title: string; text: string; label: string; message: string }
  related: string[]
}
