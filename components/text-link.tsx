import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

/** Enlace de texto dorado sobre fondo claro: subrayado fino y flecha que avanza 3 px. */
export function TextLink({
  href,
  children,
  className = "",
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={`group/link inline-flex min-h-11 items-center gap-2 font-medium text-accent-ink ${className}`}
    >
      <span className="underline decoration-accent/40 decoration-1 underline-offset-[6px] transition-colors duration-300 group-hover/link:decoration-accent-ink">
        {children}
      </span>
      <ArrowRight
        className="h-4 w-4 shrink-0 transition-transform duration-300 ease-suave group-hover/link:translate-x-[3px]"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </Link>
  )
}
