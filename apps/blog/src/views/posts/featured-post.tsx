import { Link } from "@bitcart/tanstack-start-kit/navigation"

import type { PostSummary } from "#/common/content/posts"
import { getPostHref } from "#/common/navigation"

import { Byline } from "./byline"
import { CategoryBadge } from "./category-badge"
import { CoverImage } from "./cover-image"

export type FeaturedPostProps = {
  post: PostSummary
  label: string
}

export const FeaturedPost: React.FC<FeaturedPostProps> = ({ post, label }) => (
  <article className="group gap-6 grid items-center relative md:gap-10 md:grid-cols-[3fr_2fr]">
    <CoverImage
      post={post}
      layout="feature"
      loadPriority="high"
      className="border rounded-xl shadow-sm"
    />

    <div className="flex flex-col gap-4 items-start">
      <div className="flex gap-3 items-center">
        <span className="text-sm text-primary-text font-medium">{label}</span>
        <CategoryBadge category={post.category} />
      </div>

      <h2 className="text-2xl tracking-tight font-bold text-balance md:text-3xl">
        <Link
          href={getPostHref(post.slug)}
          className="group-hover:text-primary-text after:inset-0 after:absolute"
        >
          {post.title}
        </Link>
      </h2>

      <p className="text-muted-foreground">{post.description}</p>
      <Byline post={post} />
    </div>
  </article>
)
