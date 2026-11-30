import { RootShell, metadataFor, rootViewport } from "@/app/_shell/root-shell"

export const viewport = rootViewport
export const metadata = metadataFor("ca")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="ca">{children}</RootShell>
}
