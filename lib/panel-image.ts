import type { AdminPhoto } from "@/lib/events"
import { sizeUrl } from "@/lib/photo-sizes"

/** Versión de 640 px para el panel: la copia ya preparada o, si falta, la del optimizador. */
export const panelImage = ({ id, url, copies }: Pick<AdminPhoto, "id" | "url" | "copies">) =>
  copies ? sizeUrl(id, 640, copies) : `/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`

/** Miniatura: la misma copia o, mientras no exista, la de 256 px del optimizador. */
export const thumbnail = ({ id, url, copies }: Pick<AdminPhoto, "id" | "url" | "copies">) => ({
  src: copies ? sizeUrl(id, 640, copies) : url,
  unoptimized: copies > 0,
  sizes: "256px",
})
