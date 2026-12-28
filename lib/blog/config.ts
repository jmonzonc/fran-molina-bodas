/** Aparte del registro de entradas: el menú y el pie (client components) no deben arrastrar los textos. */
export const BLOG_PATH = "/blog"

export const postPath = (slug: string) => `${BLOG_PATH}/${slug}`
