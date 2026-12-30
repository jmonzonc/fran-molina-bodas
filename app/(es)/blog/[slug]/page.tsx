import { BlogPostPage, postMetadata, postParams, type BlogPostPageProps } from "@/components/pages/blog-post-page"

export const dynamicParams = false

export const generateStaticParams = postParams

export const generateMetadata = (props: BlogPostPageProps) => postMetadata(props)

export default function Page(props: BlogPostPageProps) {
  return <BlogPostPage {...props} />
}
