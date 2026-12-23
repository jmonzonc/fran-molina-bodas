import { cva } from "class-variance-authority"

/**
 * Botones de la web pública. Una sola respuesta al puntero (sube 1 px, aclara
 * el tono y suaviza la sombra) y una sola al pulsar, en todas las páginas.
 */
export const cta = cva(
  "group/cta inline-flex items-center justify-center gap-2.5 rounded-2xl text-center font-semibold uppercase tracking-wide [text-shadow:none] transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-suave hover:-translate-y-px active:translate-y-0 active:scale-[0.985] active:duration-100",
  {
    variants: {
      variant: {
        gold: "luz bg-accent text-accent-foreground shadow-lg hover:bg-accent-claro hover:shadow-xl",
        /** Secundario sobre fondo claro */
        outline:
          "border border-accent/50 bg-accent/[0.06] text-accent-ink hover:border-accent hover:bg-accent/[0.18]",
        /** Secundario sobre fondo oscuro */
        outlineDark:
          "border border-accent/45 text-accent hover:border-accent/80 hover:bg-accent/10",
        /** Secundario sobre fotografía */
        glass:
          "border border-white/35 text-white backdrop-blur-sm hover:border-white/70 hover:bg-white/10",
      },
      size: {
        sm: "min-h-11 px-5 py-2.5 text-xs",
        md: "min-h-13 px-7 py-3.5 text-sm",
        lg: "min-h-14 px-8 py-3.5 text-sm sm:text-base",
      },
    },
    defaultVariants: { variant: "gold", size: "md" },
  },
)
