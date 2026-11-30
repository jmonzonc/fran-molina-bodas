import { RootShell, metadataFor, rootViewport } from "@/app/_shell/root-shell"

export const viewport = rootViewport
export const metadata = metadataFor("es")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="es">{children}</RootShell>
}
