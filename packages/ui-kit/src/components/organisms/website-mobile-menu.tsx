import { useIsClient } from "@bitcart/hooks"
import {
  MOBILE_MENU_CONTENT_TESTID,
  MOBILE_MENU_TOGGLE_TESTID,
  UI_THEME_MOBILE_TOGGLE_TESTID,
} from "@bitcart/qa"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { Loader, Menu } from "lucide-react"
import React, { useCallback, useMemo, useRef, useState } from "react"
import { isEmptyish } from "remeda"

import { useArrowKeyNavigation, useCurrentBreakpoint, useLayoutContext } from "@/hooks"

import { Button } from "../atoms/button"
import {
  Drawer,
  DrawerFooter,
  DrawerHeader,
  DrawerTrigger,
  type DrawerTriggerProps,
} from "../atoms/drawer"
import { LinkButton } from "../atoms/link-button"
import { DrawerPanel } from "../molecules/drawer-panel"
import { DrawerPopup } from "../molecules/drawer-popup"
import { ThemeToggle } from "../molecules/theme-toggle"

const DEFAULT_TRIGGER_RENDER = <Button size="icon-lg" variant="ghost" />

export type WebsiteMobileMenuProps = {
  layoutControls?: React.ReactNode
  triggerIcon?: React.ReactNode
  triggerRender?: DrawerTriggerProps["render"]
  classNames?: { trigger?: string; popup?: string }
}

export const WebsiteMobileMenu: React.FC<WebsiteMobileMenuProps> = ({
  layoutControls,
  triggerIcon: customTriggerIcon,
  triggerRender = DEFAULT_TRIGGER_RENDER,
  classNames,
}) => {
  const { t } = useLingui()

  const {
    Link,
    currentRoute,

    layoutConfig: {
      brand,
      project,
      navigation: { rootRoutePathname },
    },

    primaryNavCatalog: { iconLinks, labeledLinks },
  } = useLayoutContext()

  const isClient = useIsClient()
  const currentBreakpoint = useCurrentBreakpoint()
  const popupRef = useRef<HTMLDivElement>(null)
  const labeledNavRef = useArrowKeyNavigation({ prevKey: "ArrowUp", nextKey: "ArrowDown" })
  const iconNavRef = useArrowKeyNavigation({ prevKey: "ArrowLeft", nextKey: "ArrowRight" })
  const [isOpen, setIsOpen] = useState(false)
  const toggle = useCallback(() => setIsOpen((state) => !state), [])
  const close = useCallback(() => setIsOpen(false), [])

  const getInitialFocusElement = useCallback(
    () =>
      popupRef.current?.querySelector<HTMLElement>("[aria-current='page']") ??
      popupRef.current?.querySelectorAll<HTMLElement>("a, button").item(1) ??
      null,

    [],
  )

  const triggerIcon = useMemo(() => {
    if (isClient) {
      return customTriggerIcon ?? <Menu />
    } else {
      return <Loader className="text-foreground animate-spin" />
    }
  }, [customTriggerIcon, isClient])

  return (
    <Drawer open={isOpen && currentBreakpoint === "sm"} onOpenChange={setIsOpen}>
      <DrawerTrigger
        disabled={!isClient}
        onClick={toggle}
        render={triggerRender}
        className={classNames?.trigger}
        aria-label={isOpen ? t`Close menu` : t`Open menu`}
        data-testid={MOBILE_MENU_TOGGLE_TESTID}
      >
        {triggerIcon}
      </DrawerTrigger>

      <DrawerPopup
        ref={popupRef}
        initialFocus={getInitialFocusElement}
        keepMounted={currentBreakpoint === "sm"}
        className={classNames?.popup}
        aria-label={t`Main Menu`}
      >
        <DrawerHeader className="flex-row items-center justify-center">
          <Link
            href={rootRoutePathname}
            onClick={close}
            className={cn(`
              p-1 px-2 rounded-lg flex gap-3 w-fit items-center
              focus-visible:text-primary-text focus-visible:outline-3 focus-visible:outline-ring/90
              hover:text-primary-text
            `)}
          >
            <div className="flex size-10 items-center justify-center">
              <img alt="" src={project?.logoImageSrc ?? brand.logoImageSrc} className="size-10" />
            </div>

            <span className="text-2xl font-bold">{project?.canonicalName ?? brand.name}</span>
          </Link>
        </DrawerHeader>

        <DrawerPanel scrollFade={false} data-testid={MOBILE_MENU_CONTENT_TESTID}>
          <nav
            ref={labeledNavRef}
            className="flex flex-col gap-2 w-full"
            aria-label={t`Navigation`}
          >
            {labeledLinks.map((link) => {
              const isActive = !link.isExternal && link.href === currentRoute.pathnameWithHash

              return (
                <LinkButton
                  key={link.label + link.href}
                  onClick={close}
                  variant="ghost"
                  className={cn("text-left w-full justify-start", {
                    "text-accent-foreground bg-accent": isActive,
                  })}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={link.hint ?? link.label}
                  href={link.href}
                >
                  {link.label}
                </LinkButton>
              )
            })}
          </nav>
        </DrawerPanel>

        <DrawerFooter className="bg-transparent">
          <div
            className={cn(
              "flex gap-4 w-full items-center",

              {
                "justify-end": isEmptyish(iconLinks),
                "justify-between": !isEmptyish(iconLinks),
              },
            )}
          >
            {!isEmptyish(iconLinks) && (
              <nav ref={iconNavRef} className="flex gap-4" aria-label={t`Other links`}>
                {iconLinks?.map(({ icon: Icon, ...link }) => {
                  return (
                    <LinkButton
                      key={link.hint + link.href}
                      onClick={close}
                      title={link.hint}
                      size="icon-lg"
                      variant="ghost"
                      className="bg-muted/25 hover:text-primary-text dark:hover:bg-accent/30"
                      aria-label={link.hint}
                      href={link.href}
                    >
                      <Icon aria-hidden="true" />
                    </LinkButton>
                  )
                })}
              </nav>
            )}

            {layoutControls}

            <ThemeToggle
              testId={UI_THEME_MOBILE_TOGGLE_TESTID}
              className="bg-muted/25 size-10 hover:text-primary-text dark:hover:bg-accent/30"
            />
          </div>
        </DrawerFooter>
      </DrawerPopup>
    </Drawer>
  )
}
