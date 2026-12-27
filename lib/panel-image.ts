import type { AdminPhoto } from "@/lib/events"
import { sizeUrl } from "@/lib/photo-sizes"

/** Versión de 640 px para el panel: la copia ya preparada o, si falta, la del optimizador. */
export const panelImage = ({ id, url, resized }: Pick<AdminPhoto, "id" | "url" | "resized">) =>
  resized ? sizeUrl(id, 640) : `/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`
