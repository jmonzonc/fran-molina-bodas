import type { Metadata } from "next"
import Link from "next/link"

import { BLOG_PATH, postPath } from "@/lib/blog/config"
import { POSTS, latestUpdate } from "@/lib/blog/posts"
import { BUSINESS_INFO, SITE_URL } from "@/lib/config"
import { IN_LANGUAGE, breadcrumbSchema } from "@/lib/schema"
import { Container, Section } from "@/components/ui/container"
import { BlogImage } from "@/components/blog/blog-image"
import { PostCards } from "@/components/blog/post-cards"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

const TITLE = "Blog de bodas en Tarragona: horarios, lugares y presupuestos"
const DESCRIPTION =
  "Guías para organizar una boda en Tarragona y la Costa Daurada: hora de la ceremonia, lugares para la preboda, cronograma y presupuesto del fotógrafo."
const URL = `${SITE_URL}${BLOG_PATH}`
const [first, ...rest] = POSTS

export const blogMetadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    type: "website",
    locale: "es_ES",
    siteName: BUSINESS_INFO.name,
    images: [{ url: `${SITE_URL}/images/blog/${first.image.name}-og.jpg`, width: 1200, height: 630, alt: first.image.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${SITE_URL}/images/blog/${first.image.name}-og.jpg`],
  },
}

export function BlogPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbSchema("es", [{ name: "Blog", path: BLOG_PATH }]),
            {
              "@context": "https://schema.org",
              "@type": "Blog",
              "@id": `${URL}#blog`,
              name: TITLE,
              description: DESCRIPTION,
              url: URL,
              inLanguage: IN_LANGUAGE.es,
              dateModified: latestUpdate,
              publisher: { "@id": `${SITE_URL}/#business` },
              blogPost: POSTS.map((post) => ({
                "@type": "BlogPosting",
                headline: post.title,
                url: `${SITE_URL}${postPath(post.slug)}`,
                datePublished: post.published,
              })),
            },
          ]),
        }}
      />
      <main>
        <Section className="bg-background pt-32 md:pt-40">
          <Container width="wide">
            <h1 className="max-w-[18ch] font-serif text-h1 leading-display text-primary">Organizar una boda en Tarragona</h1>
            <p className="mt-5 max-w-[56ch] text-body-lg text-muted-foreground">
              Horarios de sol, lugares para las fotos, cronogramas y presupuestos para casarse en la Costa Daurada.
            </p>

            <Link href={postPath(first.slug)} className="group mt-12 grid items-center gap-8 rounded-2xl lg:grid-cols-[1.5fr_1fr] lg:gap-14">
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-lino">
                <BlogImage
                  name={first.image.name}
                  alt={first.image.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.02]"
                  style={{ objectPosition: first.image.position }}
                />
                <span className="hilo" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-accent-ink">{first.topic}</p>
                <h2 className="mt-2 font-serif text-h2 leading-heading text-primary underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-300 group-hover:decoration-accent">
                  {first.title}
                </h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">{first.description}</p>
              </div>
            </Link>

            <div className="mt-16 border-t border-border pt-8">
              <h2 className="sr-only">Más artículos</h2>
              <PostCards posts={rest} />
            </div>
          </Container>
        </Section>
        <ContactSection />
        <Footer />
      </main>
    </>
  )
}
