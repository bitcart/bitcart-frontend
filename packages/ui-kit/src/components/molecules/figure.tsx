import type { HttpHref } from "@bitcart/core/navigation"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { Play } from "lucide-react"
import { useState } from "react"

import { DialogTrigger } from "../atoms/dialog"
import { FIGURE_FRAME_CLASS_NAME } from "../atoms/figure-styles"
import { FigureZoom } from "./figure-zoom"
import { useFigureImageZoom } from "./figure-zoom-registry"

export type FigureProps = React.ComponentProps<"figure"> & {}

export const Figure: React.FC<FigureProps> = ({ className, ...props }) => {
  return (
    <FigureZoom>
      <figure data-slot="figure" className={cn("not-prose my-8", className)} {...props} />
    </FigureZoom>
  )
}

export type FigureImageProps = React.ComponentProps<"img"> & {}

export const FigureImage: React.FC<FigureImageProps> = ({ className, alt, ...props }) => {
  const { t } = useLingui()
  const { id, imageRef, triggerRef, isZoomable } = useFigureImageZoom({ ...props, alt })

  return (
    <div
      data-slot="figure-image"
      className="mx-auto max-w-full w-fit relative in-[[data-slot=figure-gallery]]:w-full"
    >
      <img
        alt={alt}
        loading="lazy"
        className={cn(
          FIGURE_FRAME_CLASS_NAME,
          "h-auto max-w-full block",
          `
            in-[[data-slot=figure-gallery]]:w-full in-[[data-slot=figure-gallery]]:aspect-[4/3]
            in-[[data-slot=figure-gallery]]:object-cover in-[[data-slot=figure-gallery]]:object-top
          `,
          className,
        )}
        {...props}
        ref={imageRef}
      />

      {isZoomable && (
        <DialogTrigger
          ref={triggerRef}
          payload={id}
          aria-label={alt ? t`Enlarge image: ${alt}` : t`Enlarge image`}
          className={cn(`
            outline-offset-2 rounded-xl cursor-zoom-in inset-0 absolute
            focus-visible:outline-3 focus-visible:outline-ring
          `)}
        />
      )}
    </div>
  )
}

export type FigureVideoEmbedProps = {
  src: HttpHref
  poster: string
  title: string
  className?: string
}

//* Add the player's autoplay parameter to `src`, or the reader has to press play twice.
export const FigureVideoEmbed: React.FC<FigureVideoEmbedProps> = ({
  src,
  poster,
  title,
  className,
}) => {
  const { t } = useLingui()
  const [isPlayerLoaded, setIsPlayerLoaded] = useState(false)

  return (
    <div
      data-slot="figure-video-embed"
      className={cn(
        FIGURE_FRAME_CLASS_NAME,
        "bg-muted w-full aspect-video relative overflow-hidden",
        className,
      )}
    >
      {isPlayerLoaded ? (
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="size-full inset-0 absolute"
        />
      ) : (
        <button
          type="button"
          aria-label={t`Play video: ${title}`}
          onClick={() => setIsPlayerLoaded(true)}
          className={cn(`
            group outline-offset-[-4px] size-full cursor-pointer inset-0 absolute
            focus-visible:outline-3 focus-visible:outline-ring
          `)}
        >
          <img src={poster} alt="" loading="lazy" className="size-full object-cover" />

          <span
            className={cn(`
              text-primary-foreground rounded-full bg-primary flex size-16 shadow-lg
              transition-transform items-center left-1/2 top-1/2 justify-center absolute
              -translate-1/2
              group-hover:scale-110
              motion-reduce:transition-none
            `)}
          >
            <Play aria-hidden className="ml-1 size-7 fill-current" />
          </span>
        </button>
      )}
    </div>
  )
}
