import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { useMemo } from "react"
import { prop, sortBy } from "remeda"

import { useLayoutContext } from "#/hooks"
import { getLayoutRegionNavigationDirectory, getTargetBlankA11yHint } from "#/utils"

export type WebsiteFooterProps = {
  classNames?: { root?: string }
}

const currentYear = new Date().getFullYear()

export const WebsiteFooter: React.FC<WebsiteFooterProps> = ({ classNames }) => {
  const { t, i18n } = useLingui()

  const {
    Link,
    layoutConfig: { brand, project, navigation },
  } = useLayoutContext()

  /**
   * All navigation groups containing only the links relevant for this component.
   */
  const navDirectory = useMemo(
    () => getLayoutRegionNavigationDirectory("footer", navigation.directory),
    [navigation.directory],
  )

  const copyrightText = `© ${
    project?.copyrightSinceYear ? `${project?.copyrightSinceYear} — ` : ""
  }${currentYear} ${brand.name}. ${project?.copyrightAppendix ?? t`All rights reserved.`}`

  const iconLinks = useMemo(
    () =>
      navDirectory.iconLinks &&
      sortBy(navDirectory.iconLinks.flatMap(prop("items")), (link) =>
        "globalPriority" in link ? link.globalPriority : Number.POSITIVE_INFINITY,
      ).map(({ icon: Icon, ...link }) => {
        const a11yAwareProps = link.isExternal
          ? { href: link.href, a11yHint: getTargetBlankA11yHint(i18n) }
          : { href: link.href }

        return (
          <Link
            key={link.hint + link.href}
            title={link.hint}
            className="text-muted-foreground transition-colors hover:text-primary-text"
            aria-label={link.hint}
            {...a11yAwareProps}
          >
            <Icon className="size-5" aria-hidden="true" />
          </Link>
        )
      }),

    [Link, i18n, navDirectory.iconLinks],
  )

  return (
    <footer className={cn("border-t border-muted dark:border-border", classNames?.root)}>
      <div className="mx-auto px-4 py-12 max-w-7xl lg:px-8 md:px-6">
        <div className="flex flex-col gap-15 lg:flex-row lg:gap-8">
          <div className="flex flex-col max-w-md w-full">
            <Link href={navigation.rootRoutePathname} className="mb-4 flex items-center space-x-3">
              <img alt="" src={project?.logoImageSrc ?? brand.logoImageSrc} className="size-8" />

              <span className="text-xl font-bold">{project?.canonicalName ?? brand.name}</span>
            </Link>

            {(project?.description ?? brand.tagline) && (
              <p className="text-muted-foreground mb-4 max-w-md">
                {project?.description ?? brand.tagline}
              </p>
            )}

            <div className="flex gap-4">{iconLinks}</div>
          </div>

          <div className="flex flex-wrap gap-20 w-full justify-start lg:gap-8 lg:justify-around">
            {navDirectory.labeledLinks.map((group, idx) => (
              <div key={idx + group.groupTitle} className="flex flex-col gap-4">
                <h2 className="text-sm tracking-wider font-semibold uppercase">
                  {group.groupTitle}
                </h2>

                <ul className="flex flex-col gap-3">
                  {sortBy(group.items, (link) =>
                    "globalPriority" in link ? link.globalPriority : Number.POSITIVE_INFINITY,
                  ).map((link) => {
                    const a11yAwareProps = link.isExternal
                      ? { href: link.href, a11yHint: getTargetBlankA11yHint(i18n) }
                      : { href: link.href }

                    return (
                      <li key={link.label + link.href}>
                        <Link
                          className={cn(`
                            text-muted-foreground transition-colors
                            hover:text-primary-text
                          `)}
                          aria-label={link.hint ?? link.label}
                          {...a11yAwareProps}
                        >
                          {link.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground text-center">{copyrightText}</p>
        </div>
      </div>
    </footer>
  )
}
