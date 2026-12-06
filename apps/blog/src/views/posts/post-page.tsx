import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"

import { BRAND_RENAME_DATE } from "#/common/constants"
import type { PostSummary } from "#/common/content/posts"

import { Byline } from "./byline"
import { CategoryBadge } from "./category-badge"
import { CoverImage } from "./cover-image"
import { NeighbourCard } from "./neighbour-card"
import { RenameNote } from "./rename-note"

export type PostPageProps = {
  post: PostSummary
  newer?: PostSummary
  older?: PostSummary
  children: React.ReactNode
}

export const PostPage: React.FC<PostPageProps> = ({ post, newer, older, children }) => {
  const { t } = useLingui()
  const isBeforeRename = post.date < BRAND_RENAME_DATE

  return (
    <article className="mx-auto px-4 pb-12 pt-6 max-w-7xl lg:px-8 md:px-6 md:pb-16 md:pt-10">
      <header className="gap-6 grid items-center md:gap-10 md:grid-cols-[2fr_3fr]">
        <div className="flex flex-col gap-4 items-start">
          <CategoryBadge category={post.category} />
          <h1 className="text-3xl tracking-tight font-bold text-balance md:text-4xl">
            {post.title}
          </h1>
          <p className="text-lg text-muted-foreground">{post.description}</p>
          <Byline post={post} />
        </div>

        <CoverImage
          post={post}
          layout="feature"
          loadPriority="high"
          className="border rounded-xl shadow-sm max-md:-order-1"
        />
      </header>

      {isBeforeRename && <RenameNote className="mx-auto mt-10 max-w-3xl md:mt-14" />}

      <div
        className={cn(
          "mx-auto max-w-3xl prose prose-lg",
          isBeforeRename ? "mt-8" : "mt-10 md:mt-14",
        )}
      >
        {children}
      </div>

      {(newer ?? older) && (
        <nav
          aria-label={t`More posts`}
          className="mx-auto mt-14 gap-4 grid max-w-3xl sm:grid-cols-2"
        >
          {older && <NeighbourCard post={older} direction="older" />}
          {newer && <NeighbourCard post={newer} direction="newer" />}
        </nav>
      )}
    </article>
  )
}
