import { useIsClient } from "@bitcart/hooks"
import { cn } from "@bitcart/unocss-kit/utils"
import { useMemo } from "react"

import { useCssRuntimeFeatureSupport, useLayoutContext, useWindowScrollThreshold } from "#/hooks"
import type { WithChildren } from "#/types"

export type WebsiteHeaderProps = WithChildren & {
  className?: string
}

export const WebsiteHeader: React.FC<WebsiteHeaderProps> = ({ className, children }) => {
  const {
    Link,

    layoutConfig: {
      brand,
      project,
      navigation: { rootRoutePathname },
    },
  } = useLayoutContext()

  const isClient = useIsClient()
  const { isScrolled } = useWindowScrollThreshold({ axis: "vertical", value: 20 })

  const isCssScrollStateTrackable = useCssRuntimeFeatureSupport({
    property: "container-type",
    value: "scroll-state",
  })

  const logoLabelText = project?.canonicalName ?? brand.name
  const logoLabelTextFragments = useMemo(() => logoLabelText.split(" "), [logoLabelText])

  //* Prevents collisions with the nav menu on small screens.
  const logoLabel = useMemo(
    () =>
      logoLabelTextFragments.length > 1 ? (
        <>
          <span className="text-lg leading-none font-bold flex-col gap-1 hidden max-lg:flex">
            {logoLabelTextFragments.map((textFragment) => (
              <span key={textFragment}>{textFragment}</span>
            ))}
          </span>

          <span className="text-2xl font-bold max-lg:hidden">{logoLabelText}</span>
        </>
      ) : (
        <span className="text-2xl font-bold">{logoLabelText}</span>
      ),

    [logoLabelText, logoLabelTextFragments],
  )

  return (
    <header
      className={cn(
        `
          h-16 inset-x-0 top-0 fixed z-40
          @document/scroll-top:glassy @document/scroll-top:shadow-lg
        `,

        //* JS fallback for the browsers that don't ship `scroll-state` container queries yet.
        {
          "bg-transparent": isClient && !isCssScrollStateTrackable && !isScrolled,
          glassy: isClient && !isCssScrollStateTrackable && isScrolled,
        },

        className,
      )}
    >
      <div className="mx-auto px-4 max-w-8xl lg:px-8 md:px-6">
        <div className="flex h-16 items-center justify-between">
          <Link
            href={rootRoutePathname}
            className={cn(`
              text-foreground p-1 px-2 rounded-lg flex gap-3 transition-scale duration-200
              items-center
              focus-visible:text-primary-text focus-visible:outline-3 focus-visible:outline-ring/90
              hover:text-primary-text hover:scale-105
              [#root:has(#main-content-link:focus)_&]:opacity-0
            `)}
          >
            <div className="flex size-10 items-center justify-center">
              <img alt="" src={project?.logoImageSrc ?? brand.logoImageSrc} className="size-10" />
            </div>

            {logoLabel}
          </Link>

          <div className="flex gap-4 h-9 items-center">{children}</div>
        </div>
      </div>
    </header>
  )
}
