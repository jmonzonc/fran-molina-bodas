import type { ReactNode } from "react"
import Link from "next/link"

import { BlogImage } from "@/components/blog/blog-image"

/** stacked: en móvil cada fila pasa a ser una ficha con el nombre de la columna delante. */
export function DataTable({
  caption,
  head,
  rows,
  stacked = false,
}: {
  caption: string
  head: string[]
  rows: ReactNode[][]
  stacked?: boolean
}) {
  return (
    <div className="my-8 overflow-x-auto rounded-2xl border border-border bg-card" tabIndex={0} role="region" aria-label={caption}>
      <table className={`tabular w-full border-collapse text-left text-sm sm:text-[15px] ${stacked ? "tabla-fichas" : ""}`}>
        <caption className="border-b border-border px-4 py-4 text-left text-sm text-muted-foreground sm:px-5">{caption}</caption>
        <thead className="bg-lino text-primary">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-3 py-3 align-bottom font-semibold sm:px-5">{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-border">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="px-3 py-3 align-top font-medium text-foreground sm:px-5">{cell}</th>
                ) : (
                  <td key={j} data-columna={head[j]} className="px-3 py-3 align-top text-muted-foreground sm:px-5">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Figure({ name, alt, caption }: { name: string; alt: string; caption: ReactNode }) {
  return (
    <figure className="my-10">
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-lino">
        <BlogImage name={name} alt={alt} fill sizes="(max-width: 768px) 100vw, 720px" className="object-cover" />
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">{caption}</figcaption>
    </figure>
  )
}

/** Enlace interno dentro del texto. */
export function A({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href}>{children}</Link>
}

/** Cita literal con autoría. */
export function Quote({ text, author, source, href }: { text: string; author: string; source: string; href: string }) {
  return (
    <blockquote cite={href} className="my-8 border-l-2 border-accent pl-5">
      <p className="font-serif text-h3 leading-snug text-primary">«{text}»</p>
      <footer className="mt-2 text-sm">
        {author}, <cite className="not-italic"><Source href={href}>{source}</Source></cite>
      </footer>
    </blockquote>
  )
}

/** Fuente externa. */
export function Source({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener">{children}</a>
}
