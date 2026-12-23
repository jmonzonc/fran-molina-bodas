import type { AnchorHTMLAttributes } from "react"
const P = "https://www.franmomarchbodas.es"
/** Anclas de la portada dentro de la maqueta; el resto de páginas, en la web actual. */
export default function Link({ href = "", ...r }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const h = String(href)
  if (h === "/") return <a {...r} href="#inicio" />
  if (h.startsWith("/#")) return <a {...r} href={h.slice(1)} />
  if (h.startsWith("#")) return <a {...r} href={h} />
  return <a target="_blank" rel="noopener" {...r} href={h.startsWith("/") ? P + h : h} />
}
