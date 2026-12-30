import type { BlogPost } from "@/lib/blog/types"
import { cronogramaBoda } from "@/content/blog/cronograma-boda-hora-a-hora"
import { horaCeremonia } from "@/content/blog/a-que-hora-casarse-tarragona"
import { lugaresPreboda } from "@/content/blog/lugares-preboda-tarragona"
import { presupuestoFotografo } from "@/content/blog/presupuesto-fotografo-boda-preguntas"
import { sameDayEdit } from "@/content/blog/same-day-edit-boda"

/** En el orden del listado. Al añadir una entrada, incluirla aquí basta para el sitemap. */
export const POSTS: BlogPost[] = [horaCeremonia, lugaresPreboda, presupuestoFotografo, cronogramaBoda, sameDayEdit]

export const getPost = (slug: string) => POSTS.find((post) => post.slug === slug)

export const getPosts = (slugs: string[]) =>
  slugs.map(getPost).filter((post): post is BlogPost => Boolean(post))

export const latestUpdate = POSTS.map((post) => post.updated).sort().at(-1) ?? ""
