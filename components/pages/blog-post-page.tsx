import type { Metadata } from "next"
import { Fragment, isValidElement, type ReactNode } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"

import type { BlogPost } from "@/lib/blog/types"
import { BLOG_PATH, postPath } from "@/lib/blog/config"
import { POSTS, getPost, getPosts } from "@/lib/blog/posts"
import { BUSINESS_INFO, BUSINESS_PROFILES, SITE_URL, getWhatsAppLink } from "@/lib/config"
import { cta } from "@/lib/cta"
import { ROUTES } from "@/lib/i18n/config"
import { IN_LANGUAGE, breadcrumbSchema, faqSchema } from "@/lib/schema"
import { Container, Section } from "@/components/ui/container"
import { BlogImage } from "@/components/blog/blog-image"
import { PostCards } from "@/components/blog/post-cards"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"
import { WhatsAppIcon } from "@/components/whatsapp-icon"

export interface BlogPostPageProps {
  params: Promise<{ slug: string }>
}

export const postParams = () => POSTS.map(({ slug }) => ({ slug }))

const ogImage = (post: BlogPost) => `${SITE_URL}/images/blog/${post.image.name}-og.jpg`

const longDate = (date: string) =>
  new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date))

export async function postMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return { robots: { index: false } }
  const url = `${SITE_URL}${postPath(post.slug)}`
  return {
    title: { absolute: post.metaTitle },
    description: post.description,
    authors: [{ name: BUSINESS_INFO.name, url: SITE_URL }],
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated,
      locale: "es_ES",
      siteName: BUSINESS_INFO.name,
      images: [{ url: ogImage(post), width: 1200, height: 630, alt: post.image.alt }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [ogImage(post)] },
  }
}

/** Texto de una respuesta para el JSON-LD: el mismo que se lee en la página. */
function plainText(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(plainText).join("")
  if (isValidElement<{ children?: ReactNode }>(node)) return plainText(node.props.children)
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

function postSchema(post: BlogPost) {
  const url = `${SITE_URL}${postPath(post.slug)}`
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#articulo`,
    headline: post.title,
    description: post.description,
    image: [ogImage(post), `${SITE_URL}/images/blog/${post.image.name}-1920.avif`],
    datePublished: post.published,
    dateModified: post.updated,
    inLanguage: IN_LANGUAGE.es,
    mainEntityOfPage: url,
    articleSection: post.topic,
    isPartOf: { "@id": `${SITE_URL}${BLOG_PATH}#blog` },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#business`, name: BUSINESS_INFO.name, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#business` },
  }
}

export async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            breadcrumbSchema("es", [
              { name: "Blog", path: BLOG_PATH },
              { name: post.title, path: postPath(post.slug) },
            ]),
            postSchema(post),
            faqSchema(post.faqs.map(({ question, answer }) => ({ question, answer: plainText(answer) })), "es"),
          ]).replace(/</g, "\\u003c"),
        }}
      />
      <main>
        <article className="bg-background pb-[clamp(4rem,8vw,7rem)] pt-28 md:pt-36">
          <Container width="content">
            <header className="mx-auto max-w-[900px]">
              <nav aria-label="Migas de pan" className="text-sm text-muted-foreground">
                <Link href="/" className="inline-flex min-h-11 items-center hover:text-accent-ink">Inicio</Link>
                <span className="mx-2" aria-hidden="true">/</span>
                <Link href={BLOG_PATH} className="inline-flex min-h-11 items-center hover:text-accent-ink">Blog</Link>
              </nav>
              <h1 className="mt-3 font-serif text-[clamp(2.1rem,1.5rem+2.6vw,3.75rem)] leading-heading text-primary">{post.title}</h1>
              <p className="mt-5 text-sm text-muted-foreground">
                {BUSINESS_INFO.name} · <time dateTime={post.updated}>{longDate(post.updated)}</time>
              </p>
            </header>
            <div className="relative mt-9 aspect-[4/3] overflow-hidden rounded-2xl bg-lino sm:aspect-[2/1]">
              <BlogImage
                name={post.image.name}
                alt={post.image.alt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1200px) 100vw, 1104px"
                className="object-cover"
                style={{ objectPosition: post.image.position }}
              />
            </div>
          </Container>

          <Container width="content" className="mt-10 grid gap-9 lg:mt-12 lg:grid-cols-[14rem_minmax(0,45rem)] lg:justify-center lg:gap-x-16 lg:gap-y-0">
            <div className="articulo articulo-respuesta lg:col-start-2">{post.answer}</div>
            <nav aria-label="Índice del artículo" className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <div className="lg:sticky lg:top-28">
                <p className="text-sm font-semibold text-primary">Índice</p>
                <ol className="mt-2 border-l border-border">
                  {post.sections.map(({ id, title }) => (
                    <li key={id}>
                      <a href={`#${id}`} className="flex min-h-11 items-center py-1.5 pl-4 text-sm leading-snug text-muted-foreground transition-colors duration-300 hover:text-accent-ink lg:min-h-0 lg:py-2">
                        {title}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="#dudas" className="flex min-h-11 items-center py-1.5 pl-4 text-sm leading-snug text-muted-foreground transition-colors duration-300 hover:text-accent-ink lg:min-h-0 lg:py-2">
                      Preguntas frecuentes
                    </a>
                  </li>
                </ol>
              </div>
            </nav>

            <div className="min-w-0 lg:col-start-2">
              {post.sections.map(({ id, title, body }) => (
                <section key={id} aria-labelledby={id} className="articulo">
                  <h2 id={id}>{title}</h2>
                  {body}
                </section>
              ))}

              <section aria-labelledby="dudas" className="articulo">
                <h2 id="dudas">Preguntas frecuentes</h2>
                {post.faqs.map(({ question, answer }) => (
                  <Fragment key={question}>
                    <h3>{question}</h3>
                    <p>{answer}</p>
                  </Fragment>
                ))}
              </section>

              <aside aria-label={post.cta.title} className="sobre-oscuro mt-14 rounded-2xl bg-[#1a365d] p-7 text-white sm:p-9">
                <p className="font-serif text-h3 leading-snug">{post.cta.title}</p>
                <p className="mt-3 text-white/80">{post.cta.text}</p>
                <a
                  href={getWhatsAppLink(post.cta.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-lead="whatsapp_blog"
                  className={`${cta()} mt-6`}
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  {post.cta.label}
                </a>
              </aside>

              <div className="author-bio mt-12 border-t border-border pt-7 text-muted-foreground">
                <p className="font-serif text-h3 leading-snug text-primary">{BUSINESS_INFO.name}</p>
                <p className="mt-2">
                  Fotografía y vídeo de bodas en Tarragona desde {BUSINESS_INFO.foundedYear}, con cobertura en toda Cataluña.
                  Podéis ver bodas reales en el{" "}
                  <Link href={ROUTES.es.portfolio} className="text-accent-ink underline underline-offset-4">portfolio</Link> y leer
                  opiniones en{" "}
                  <a href={BUSINESS_PROFILES.bodasNet} target="_blank" rel="noopener" className="text-accent-ink underline underline-offset-4">Bodas.net</a>.
                </p>
              </div>
            </div>
          </Container>
        </article>

        <Section className="bg-lino" aria-label="Artículos relacionados">
          <Container width="wide">
            <h2 className="font-serif text-h2 leading-heading text-primary">Seguid leyendo</h2>
            <PostCards posts={getPosts(post.related)} />
          </Container>
        </Section>
        <ContactSection />
        <Footer />
      </main>
    </>
  )
}
