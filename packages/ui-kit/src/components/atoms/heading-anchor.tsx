//* Originally ported from: https://github.com/shadcn-ui/ui/blob/main/apps/v4/mdx-components.tsx

import { cn } from "@bitcart/unocss-kit/utils"

export type HeadingAnchorProps = Omit<React.ComponentProps<"a">, "href"> & {
  href: `#${string}`
}

export const HeadingAnchor: React.FC<HeadingAnchorProps> = ({ className, children, ...props }) => {
  return (
    <a
      data-slot="heading-anchor"
      className={cn(
        "group/heading-anchor text-inherit no-underline [font-weight:inherit]",
        className,
      )}
      {...props}
    >
      <span className="underline-offset-4 group-hover/heading-anchor:underline">{children}</span>

      <span
        aria-hidden="true"
        className={cn(`
          text-muted-foreground ml-2 opacity-0 transition-opacity
          group-focus-visible/heading-anchor:opacity-100
          group-hover/heading-anchor:opacity-100
        `)}
      >
        #
      </span>
    </a>
  )
}
