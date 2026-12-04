import { Link } from "@bitcart/tanstack-start-kit/navigation"
import { Card } from "@bitcart/ui-kit/components"

import type { PostSummary } from "#/common/content/posts"
import { getPostHref } from "#/common/navigation"

import { CategoryBadge } from "./category-badge"
import { CoverImage } from "./cover-image"
import { PostMeta } from "./post-meta"

export type PostCardProps = {
  post: PostSummary
  isAboveFold?: boolean
}

export const PostCard: React.FC<PostCardProps> = ({ post, isAboveFold = false }) => (
  <Card className="group py-0 gap-0 relative overflow-hidden">
    <CoverImage post={post} layout="card" loadPriority={isAboveFold ? "eager" : "lazy"} />

    <div className="p-5 flex flex-1 flex-col gap-3 items-start">
      <CategoryBadge category={post.category} />

      <h2 className="text-lg leading-snug font-semibold">
        <Link
          href={getPostHref(post.slug)}
          className="group-hover:text-primary-text after:inset-0 after:absolute"
        >
          {post.title}
        </Link>
      </h2>

      <p className="text-sm text-muted-foreground line-clamp-3">{post.description}</p>

      <p className="text-xs text-muted-foreground mt-auto flex gap-1.5">
        <PostMeta post={post} />
      </p>
    </div>
  </Card>
)
