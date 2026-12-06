import { Button, ScrollArea } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Plural, useLingui } from "@lingui/react/macro"
import { RssIcon } from "lucide-react"
import { useMemo } from "react"

import { BLOG_NAME, BLOG_TAGLINE, RSS_FEED_PATH } from "#/common/constants"
import {
  filterPostsByAuthor,
  filterPostsByCategory,
  getCategoriesWithPosts,
  type PostSummary,
} from "#/common/content/posts"
import { AUTHORS, CATEGORIES } from "#/common/content/taxonomy"

import { AuthorAvatar } from "./author-avatar"
import { FeaturedPost } from "./featured-post"
import { FilterNav } from "./filter-nav"
import type { ListFilter } from "./list-filter"
import { PostCard } from "./post-card"

const FIRST_ROW_CARD_COUNT = 3

export type ListPageProps = {
  posts: PostSummary[]
  filter: ListFilter
}

export const ListPage: React.FC<ListPageProps> = ({ posts, filter }) => {
  const { t } = useLingui()
  const categories = useMemo(() => getCategoriesWithPosts(posts), [posts])
  const author = filter.kind === "author" ? AUTHORS[filter.key] : undefined

  const { title, description, filteredPosts } = useMemo(() => {
    if (filter.kind === "category") {
      return {
        title: CATEGORIES[filter.key].label,
        description: CATEGORIES[filter.key].description,
        filteredPosts: filterPostsByCategory(posts, filter.key),
      }
    } else if (filter.kind === "author") {
      return {
        title: AUTHORS[filter.key].name,
        description: AUTHORS[filter.key].bio,
        filteredPosts: filterPostsByAuthor(posts, filter.key),
      }
    } else
      return {
        title: BLOG_NAME,
        description: t(BLOG_TAGLINE),
        filteredPosts: posts,
      }
  }, [filter, posts, t])

  const [featuredPost, ...otherPosts] = filteredPosts

  return (
    <div className="mx-auto px-4 pb-10 pt-4 max-w-7xl lg:px-8 md:px-6 md:pb-14 md:pt-8">
      <div className="flex flex-col gap-4 justify-between lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="flex gap-2 items-center justify-between lg:justify-start">
            <h1
              className={cn(`
                text-sm text-muted-foreground font-medium flex gap-2 min-w-0 items-center
              `)}
            >
              {author && <AuthorAvatar author={author} className="size-5" />}

              <span className="text-foreground truncate">{title}</span>

              <span className="shrink-0">
                · <Plural value={filteredPosts.length} one="# post" other="# posts" />
              </span>
            </h1>

            <Button
              variant="ghost"
              size="icon-sm"
              role="link"
              nativeButton={false}
              render={<a href={RSS_FEED_PATH} aria-label={t`RSS feed`} title={t`RSS feed`} />}
              className="shrink-0 -my-1.5"
            >
              <RssIcon aria-hidden />
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-0.5 lg:truncate">{description}</p>
        </div>

        {/* Below `lg`, the row runs to the screen edges, so a cut-off pill shows that it scrolls. */}
        <ScrollArea
          scrollFade
          className={cn(`
            lg:shrink-0 lg:w-auto
            max-lg:w-[calc(100%+2rem)] max-lg:-mx-4
            md:max-lg:w-[calc(100%+3rem)] md:max-lg:-mx-6
          `)}
        >
          <div className="w-max max-lg:px-4 md:max-lg:px-6">
            <FilterNav posts={posts} categories={categories} filter={filter} />
          </div>
        </ScrollArea>
      </div>

      <div className="mt-8 flex flex-col gap-12 min-h-[60vh]">
        {featuredPost && <FeaturedPost post={featuredPost} label={t`Latest`} />}

        <div className="gap-6 grid content-start lg:grid-cols-3 sm:grid-cols-2">
          {otherPosts.map((post, index) => (
            <PostCard key={post.slug} post={post} isAboveFold={index < FIRST_ROW_CARD_COUNT} />
          ))}
        </div>
      </div>
    </div>
  )
}
