import type { Metadata } from "next"

import { PortfolioPage, portfolioMetadata } from "@/components/pages/portfolio-page"

export const metadata: Metadata = portfolioMetadata("es")

export default function Page() {
  return <PortfolioPage lang="es" />
}
