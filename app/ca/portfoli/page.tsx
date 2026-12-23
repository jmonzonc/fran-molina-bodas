import type { Metadata } from "next"

import { PortfolioPage, portfolioMetadata } from "@/components/pages/portfolio-page"

export const metadata: Metadata = portfolioMetadata("ca")

export default function Page() {
  return <PortfolioPage lang="ca" />
}
