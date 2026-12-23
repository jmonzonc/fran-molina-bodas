/**
 * Fachada de YouTube: miniatura + botón; el iframe solo existe al pulsar
 * (<details>, cero JS). La miniatura es <img> nativo: i.ytimg.com no pasa
 * por el optimizador de Vercel (devolvía 400 y el vídeo salía roto).
 * srcSet sirve hqdefault (480 px) en pantallas pequeñas y maxres en grandes.
 */
export function YouTubeFacade({
  videoId,
  title,
  id,
  label = "Reproducir vídeo",
}: {
  videoId: string
  title: string
  id: string
  label?: string
}) {
  return (
    <details
      id={id}
      className="group group/video relative aspect-video w-full overflow-hidden rounded-2xl bg-noche-2 shadow-2xl ring-1 ring-white/10"
    >
      <summary data-alianzas="" className="foco-interior sobre-oscuro absolute inset-0 flex cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden group-open/video:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
          srcSet={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg 480w, https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg 1280w`}
          sizes="(max-width: 1024px) 100vw, 50vw"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-suave group-hover/video:scale-[1.03]"
        />
        <span
          className="absolute inset-0 bg-gradient-to-t from-noche-2/80 via-black/10 to-black/20 transition-opacity duration-500 group-hover/video:opacity-80"
          aria-hidden="true"
        />
        <span className="hilo" aria-hidden="true" />
        <span className="relative flex flex-col items-center gap-7">
          <span data-boton className="relative flex h-20 w-20 items-center justify-center rounded-full">
            <span
              className="absolute -inset-2.5 rounded-full border border-[#f3deba]/80 transition-transform duration-700 ease-suave group-hover/video:scale-[1.08]"
              aria-hidden="true"
            />
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-accent shadow-2xl transition-colors duration-500 group-hover/video:bg-[#dcb287]">
              <svg className="ml-1 h-8 w-8 text-accent-foreground" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
          <span className="rounded-full bg-black/40 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white backdrop-blur-sm">
            {label}
          </span>
        </span>
        <span className="sr-only">{title}</span>
      </summary>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
        className="absolute inset-0 h-full w-full"
      />
    </details>
  )
}
