import Link from "next/link"

const TABS = [
  { id: "portfolio", href: "/admin", label: "Portfolio" },
  { id: "entregas", href: "/admin/entregas", label: "Entregas privadas" },
] as const

export function AdminNav({ current }: { current: (typeof TABS)[number]["id"] }) {
  return (
    <nav aria-label="Panel" className="flex gap-6 border-b">
      {TABS.map(({ id, href, label }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === current ? "page" : undefined}
          className={`-mb-px flex min-h-11 items-center border-b-2 text-sm font-medium transition-colors ${
            id === current ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-primary"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
