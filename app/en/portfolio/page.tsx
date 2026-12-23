import type { Metadata } from "next"

import { PortfolioPage, portfolioMetadata } from "@/components/pages/portfolio-page"

export const metadata: Metadata = portfolioMetadata("en")

export default function Page() {
  return <PortfolioPage lang="en" />
}
