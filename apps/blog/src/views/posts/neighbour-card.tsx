import { Link } from "@bitcart/tanstack-start-kit/navigation"
import { Card } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { ArrowLeft, ArrowRight } from "lucide-react"

import type { PostSummary } from "#/common/content/posts"
import { getPostHref } from "#/common/navigation"

export type NeighbourCardProps = {
  post: PostSummary
  direction: "older" | "newer"
}

export const NeighbourCard: React.FC<NeighbourCardProps> = ({ post, direction }) => {
  const { t } = useLingui()

  return (
    <Card
      className={cn("group p-5 gap-2 relative", {
        "sm:text-right sm:col-start-2 sm:items-end": direction === "newer",
      })}
    >
      <span className="text-sm text-muted-foreground flex gap-1 items-center">
        {direction === "older" ? (
          <>
            <ArrowLeft aria-hidden className="size-4" /> {t`Older post`}
          </>
        ) : (
          <>
            {t`Newer post`} <ArrowRight aria-hidden className="size-4" />
          </>
        )}
      </span>

      <Link
        href={getPostHref(post.slug)}
        className="font-semibold group-hover:text-primary-text after:inset-0 after:absolute"
      >
        {post.title}
      </Link>
    </Card>
  )
}
