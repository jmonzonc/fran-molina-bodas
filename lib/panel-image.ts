import type { AdminPhoto } from "@/lib/events"
import { sizeUrl } from "@/lib/photo-sizes"

/** Versión de 640 px para el panel: la copia ya preparada o, si falta, la del optimizador. */
export const panelImage = ({ id, url, resized }: Pick<AdminPhoto, "id" | "url" | "resized">) =>
  resized ? sizeUrl(id, 640) : `/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`

/** Miniatura: la misma copia o, mientras no exista, la de 256 px del optimizador. */
export const thumbnail = ({ id, url, resized }: Pick<AdminPhoto, "id" | "url" | "resized">) => ({
  src: resized ? sizeUrl(id, 640) : url,
  unoptimized: resized,
  sizes: "256px",
})
