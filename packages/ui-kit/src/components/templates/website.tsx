import type { LocaleId, PseudoLocaleId } from "@bitcart/core/i18n"
import { useIsClient } from "@bitcart/hooks"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"

import { useCurrentBreakpoint, useSoftKeyboardTracker } from "@/hooks"
import { LayoutContextProvider, ThemeProvider, type LayoutContextProviderProps } from "@/providers"

import { FloatingActionButton } from "../atoms/floating-action-button"
import { LayoutContainer } from "../atoms/layout-container"
import { LinkButton } from "../atoms/link-button"
import { ThemeToggle, ThemeToggleFallback } from "../molecules/theme-toggle"
import { Toaster } from "../molecules/toaster"
import { LayoutLocaleSelector, type LayoutLocaleSelectorProps } from "../organisms/locale-selector"
import { WebsiteFooter } from "../organisms/website-footer"
import { WebsiteHeader } from "../organisms/website-header"
import { WebsiteMobileMenu } from "../organisms/website-mobile-menu"
import { WebsiteNavigationMenu } from "../organisms/website-navigation-menu"

export type WebsiteLayoutProps<TSupportedLocaleId extends LocaleId | PseudoLocaleId> = Omit<
  LayoutContextProviderProps,
  "layoutConfig"
> & {
  /**
   * The application's declarative layout configuration: brand identity,
   * basic localization metadata, and the navigation link groups.
   *
   * **Must be the result of `getLayoutConfig()`**, memoized on the factory's arguments, e.g.
   * `useMemo(() => getLayoutConfig(i18n), [i18n])`: every new object rerenders the layout.
   */
  config: LayoutContextProviderProps["layoutConfig"]

  localeChangeHandler: LayoutLocaleSelectorProps<TSupportedLocaleId>["handleSelect"]

  classNames?: {
    root?: string
  }
}

export const WebsiteLayout = <TSupportedLocaleId extends LocaleId | PseudoLocaleId>({
  config,
  isHydrated = true,
  localeChangeHandler,
  classNames,
  children,
  ...props
}: WebsiteLayoutProps<TSupportedLocaleId>) => {
  const { t } = useLingui()
  const isClient = useIsClient()
  const currentBreakpoint = useCurrentBreakpoint()

  useSoftKeyboardTracker()

  return (
    <LayoutContextProvider isHydrated={isHydrated} layoutConfig={config} {...props}>
      <ThemeProvider>
        <LayoutContainer
          className={cn("bg-background flex flex-col min-h-screen", classNames?.root)}
        >
          <LinkButton
            id="main-content-link"
            href="#main-content"
            size="xl"
            className={cn(`
              transition-scale sr-only
              important:px-6 important:py-3
              focus-visible:ring-3 focus-visible:not-sr-only
              focus:bottom-3 focus:left-4 focus:z-50
              md:focus:h-10 md:focus:left-6 md:focus:top-3
              lg:focus:left-8
              focus:important:fixed
            `)}
          >
            {t`Skip to main content`}
          </LinkButton>

          <WebsiteMobileMenu
            layoutControls={<LayoutLocaleSelector handleSelect={localeChangeHandler} />}
            triggerRender={<FloatingActionButton />}
            classNames={{
              trigger: `
                bottom-[calc(env(safe-area-inset-bottom,0px)+var(--spacing)*4)] right-4 fixed z-40
                [:root[data-soft-keyboard]_&]:hidden
                md:hidden
              `,
            }}
          />

          <WebsiteHeader className="max-md:hidden">
            <WebsiteNavigationMenu
              className="hidden md:flex"
              inert={isClient && currentBreakpoint === "sm"}
            />

            {isClient ? (
              <ThemeToggle className="max-md:hidden" />
            ) : (
              <ThemeToggleFallback className="max-md:hidden" />
            )}

            <LayoutLocaleSelector
              handleSelect={localeChangeHandler}
              classNames={{ trigger: "max-md:hidden" }}
            />
          </WebsiteHeader>

          <main id="main-content" className="flex-1 md:pt-16 focus:outline-none" tabIndex={-1}>
            {children}
          </main>

          <WebsiteFooter classNames={{ root: "max-md:pb-16" }} />
        </LayoutContainer>

        <Toaster position="top-center" />
      </ThemeProvider>
    </LayoutContextProvider>
  )
}
