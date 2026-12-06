//* Originally ported from: https://coss.com/ui

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { XIcon } from "lucide-react"
import { useContext } from "react"

import { DrawerContext } from "@/contexts/drawer"
import type { DrawerPosition } from "@/types"

import { Button } from "../atoms/button"
import { DrawerBackdrop, DrawerBar, DrawerPortal, DrawerViewport } from "../atoms/drawer"

export type DrawerPopupProps = DrawerPrimitive.Popup.Props & {
  keepMounted?: boolean
  position?: DrawerPosition
  showBar?: boolean
  showCloseButton?: boolean
  variant?: "default" | "straight" | "inset"
}

export const DrawerPopup: React.FC<DrawerPopupProps> = ({
  children,
  className,
  keepMounted = true,
  position: positionProp,
  showBar = true,
  showCloseButton = false,
  variant = "default",
  ...props
}) => {
  const { t } = useLingui()
  const { position: contextPosition } = useContext(DrawerContext)
  const position = positionProp ?? contextPosition

  return (
    <DrawerPortal keepMounted={keepMounted}>
      <DrawerBackdrop />

      <DrawerViewport position={position} variant={variant}>
        <DrawerPrimitive.Popup
          className={cn(
            `
              text-popover-foreground outline-none will-change-transform bg-popover flex flex-col
              max-h-full min-h-0 min-w-0 w-full shadow-lg/5
              transition-[transform,box-shadow,height,background-color] duration-450
              ease-[cubic-bezier(0.32,0.72,0,1)] [--peek:calc(var(--spacing)*6-1px)]
              [--scale-base:calc(max(0,1-(var(--nested-drawers)*var(--stack-step))))]
              [--scale:clamp(0,calc(var(--scale-base)+(var(--stack-step)*var(--stack-progress))),1)]
              [--shrink:calc(1-var(--scale))]
              [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))]
              [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-step:0.05]
              relative touch-none
              after:bg-popover after:pointer-events-none after:absolute
              before:pointer-events-none before:shadow-[0_1px_black/4%] before:inset-0
              before:absolute
              data-swiping:select-none
              data-ending-style:shadow-transparent
              data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)]
              data-starting-style:shadow-transparent
              data-nested-drawer-open:overflow-hidden
              not-dark:bg-clip-padding
              dark:before:shadow-[0_-1px_white/6%]
            `,

            `
              data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(2%*(var(--nested-drawers)-var(--stack-progress))))]
              dark:data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(6%*(var(--nested-drawers)-var(--stack-progress))))]
            `,

            {
              [`
                transform-[translateY(calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)))]
                pb-[max(0px,calc(env(safe-area-inset-bottom,0px)+var(--drawer-snap-point-offset,0px)+clamp(0,1,var(--drawer-snap-point-offset,0px)/1px)*var(--drawer-swipe-movement-y,0px)))]
                border-t row-start-2
                -mb-[max(0px,calc(var(--drawer-snap-point-offset,0px)+clamp(0,1,var(--drawer-snap-point-offset,0px)/1px)*var(--drawer-swipe-movement-y,0px)))]
                data-ending-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))]
                data-ending-style:mb-0 data-ending-style:pb-0
                data-starting-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))]
                data-starting-style:mb-0 data-starting-style:pb-0
                has-data-[slot=drawer-bar]:pt-2
                after:h-[--bleed] after:inset-x-0 after:top-full
                not-data-starting-style:not-data-ending-style:transition-[transform,box-shadow,height,background-color,margin,padding]
              `]: position === "bottom",
            },

            {
              [`
                transform-[translateY(var(--drawer-swipe-movement-y))] border-b
                data-ending-style:transform-[translateY(calc(-100%-var(--inset)))]
                data-starting-style:transform-[translateY(calc(-100%-var(--inset)))]
                has-data-[slot=drawer-bar]:pb-2
                after:h-[--bleed] after:inset-x-0 after:bottom-full
              `]: position === "top",
            },

            {
              [`
                transform-[translateX(var(--drawer-swipe-movement-x))] border-e max-w-md
                w-[calc(100%-var(--spacing)*12)]
                data-ending-style:transform-[translateX(calc(-100%-var(--inset)))]
                data-starting-style:transform-[translateX(calc(-100%-var(--inset)))]
                has-data-[slot=drawer-bar]:pe-2
                after:w-[--bleed] after:end-full after:inset-y-0
              `]: position === "left",
            },

            {
              [`
                transform-[translateX(var(--drawer-swipe-movement-x))] border-s col-start-2 max-w-md
                w-[calc(100%-var(--spacing)*12)]
                data-ending-style:transform-[translateX(calc(100%+var(--inset)))]
                data-starting-style:transform-[translateX(calc(100%+var(--inset)))]
                has-data-[slot=drawer-bar]:ps-2
                after:w-[--bleed] after:start-full after:inset-y-0
              `]: position === "right",
            },

            { "rounded-t-2xl": variant !== "straight" && position === "bottom" },

            {
              [`
                rounded-b-2xl
                **:data-[slot=drawer-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]
              `]: variant !== "straight" && position === "top",
            },

            {
              [`
                rounded-e-2xl
                **:data-[slot=drawer-footer]:rounded-ee-[calc(var(--radius-2xl)-1px)]
              `]: variant !== "straight" && position === "left",
            },

            {
              [`
                rounded-s-2xl
                **:data-[slot=drawer-footer]:rounded-es-[calc(var(--radius-2xl)-1px)]
              `]: variant !== "straight" && position === "right",
            },

            {
              "before:rounded-t-[calc(var(--radius-2xl)-1px)]":
                variant === "default" && position === "bottom",
            },

            {
              "before:rounded-b-[calc(var(--radius-2xl)-1px)]":
                variant === "default" && position === "top",
            },

            {
              "before:rounded-e-[calc(var(--radius-2xl)-1px)]":
                variant === "default" && position === "left",
            },

            {
              "before:rounded-s-[calc(var(--radius-2xl)-1px)]":
                variant === "default" && position === "right",
            },

            {
              [`
                sm:border sm:rounded-2xl
                before:hidden
                sm:before:rounded-[calc(var(--radius-2xl)-1px)]
                sm:after:bg-transparent
                sm:**:data-[slot=drawer-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]
              `]: variant === "inset",
            },

            { "[--stack-step:0]": variant === "straight" },

            {
              [`
                h-[--drawer-height,auto]
                [--height:max(0px,calc(var(--drawer-frontmost-height,var(--drawer-height))))]
                data-nested-drawer-open:h-[--height]
              `]: position === "bottom" || position === "top",
            },

            {
              [`
                origin-[50%_calc(100%-var(--inset))]
                data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--shrink)*var(--height))))_scale(var(--scale))]
              `]: position === "bottom",
            },

            {
              [`
                origin-[50%_var(--inset)]
                data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--shrink)*var(--height))))_scale(var(--scale))]
              `]: position === "top",
            },

            {
              [`
                origin-right
                data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)))_scale(var(--scale))]
              `]: position === "left",
            },

            {
              [`
                origin-left
                data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)))_scale(var(--scale))]
              `]: position === "right",
            },

            className,
          )}
          data-slot="drawer-popup"
          {...props}
        >
          {children}

          {showCloseButton && (
            <DrawerPrimitive.Close
              aria-label={t`Close`}
              className="end-2 top-2 absolute"
              render={<Button size="icon" variant="ghost" />}
            >
              <XIcon />
            </DrawerPrimitive.Close>
          )}

          {showBar && <DrawerBar />}
        </DrawerPrimitive.Popup>

        {/*
          Mobile browser toolbar shield.
          Extends 100px below the viewport edge, giving any "levitating" browser
          toolbar (iOS 26 Liquid Glass, etc.) an opaque `--background` surface.
        */}
        <div
          aria-hidden
          className={cn(`
            mb--25 bg-background h-25 w-full pointer-events-none
            bottom-[env(safe-area-inset-bottom,0px)] fixed z-51
            md:hidden
            supports-[not_(-webkit-touch-callout:_none)]:hidden
          `)}
        />
      </DrawerViewport>
    </DrawerPortal>
  )
}
