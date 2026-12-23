/* eslint-disable */
const FOCO: Record<string, string> = { bosque: "50% 17%", playa: "50% 16%", cala: "50% 24%", piedra: "50% 22%", moto: "50% 35%", orilla: "50% 52%", pinos: "50% 60%" }
export default function Image({ src, alt, fill, priority, quality, sizes, style, className = "", fetchPriority, placeholder, blurDataURL, ...r }: any) {
  const foco = FOCO[String(src).split("/").pop()!.replace(".jpg", "")]
  return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className={className} style={{ ...(fill ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : {}), ...(foco ? { objectPosition: foco } : {}), ...style }} {...r} />
}
