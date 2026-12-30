import Link from "next/link"

import type { BlogPost } from "@/lib/blog/types"
import { postPath } from "@/lib/blog/config"
import { BlogImage } from "@/components/blog/blog-image"

const COLUMNS: Record<number, string> = { 2: "max-w-[1000px]", 4: "lg:grid-cols-4" }

export function PostCards({ posts }: { posts: BlogPost[] }) {
  return (
    <ul className={`mt-8 grid gap-x-7 gap-y-12 sm:grid-cols-2 ${COLUMNS[posts.length] ?? "lg:grid-cols-3"}`}>
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={postPath(post.slug)} aria-labelledby={`tarjeta-${post.slug}`} className="group block rounded-2xl">
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-lino">
              <BlogImage
                name={post.image.name}
                alt={post.image.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-[1.2s] ease-suave group-hover:scale-[1.02]"
                style={{ objectPosition: post.image.position }}
              />
              <span className="hilo" aria-hidden="true" />
            </div>
            <p className="mt-5 text-sm text-accent-ink">{post.topic}</p>
            <h3 id={`tarjeta-${post.slug}`} className="mt-1.5 font-serif text-h3 leading-snug text-primary underline decoration-transparent decoration-1 underline-offset-[6px] transition-colors duration-300 group-hover:decoration-accent">
              {post.title}
            </h3>
          </Link>
        </li>
      ))}
    </ul>
  )
}
