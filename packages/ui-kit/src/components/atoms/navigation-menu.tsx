//* Originally ported from: https://ui.shadcn.com

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"
import { cn } from "@bitcart/unocss-kit/utils"

export type NavigationMenuListProps = React.ComponentPropsWithRef<
  typeof NavigationMenuPrimitive.List
> & {}

export const NavigationMenuList: React.FC<NavigationMenuListProps> = ({ className, ...props }) => {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn(
        "group list-none flex flex-1 gap-1 items-center justify-center lg:gap-2 xl:gap-3",
        className,
      )}
      {...props}
    />
  )
}

export type NavigationMenuItemProps = React.ComponentPropsWithRef<
  typeof NavigationMenuPrimitive.Item
> & {}

export const NavigationMenuItem: React.FC<NavigationMenuItemProps> = ({ className, ...props }) => {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={cn("text-nowrap relative", className)}
      {...props}
    />
  )
}

export type NavigationMenuContentProps = NavigationMenuPrimitive.Content.Props & {}

export const NavigationMenuContent: React.FC<NavigationMenuContentProps> = ({
  className,
  ...props
}) => {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        `
          p-2 pr-2.5 w-full
          md:w-auto
          data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in
          data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out
          data-[motion=from-end]:slide-in-from-right-52
          data-[motion=from-start]:slide-in-from-left-52
          data-[motion=to-end]:slide-out-to-right-52
          data-[motion=to-start]:slide-out-to-left-52
        `,
        `
          group-data-[viewport=false]/navigation-menu:text-popover-foreground
          group-data-[viewport=false]/navigation-menu:border
          group-data-[viewport=false]/navigation-menu:rounded-md
          group-data-[viewport=false]/navigation-menu:bg-popover
          group-data-[viewport=false]/navigation-menu:shadow-sm
          group-data-[viewport=false]/navigation-menu:duration-200
          group-data-[viewport=false]/navigation-menu:top-full
          group-data-[viewport=false]/navigation-menu:overflow-hidden
          group-data-[viewport=false]/navigation-menu:data-closed:animate-out
          group-data-[viewport=false]/navigation-menu:data-closed:fade-out-0
          group-data-[viewport=false]/navigation-menu:data-closed:zoom-out-95
          group-data-[viewport=false]/navigation-menu:data-open:animate-in
          group-data-[viewport=false]/navigation-menu:data-open:fade-in-0
          group-data-[viewport=false]/navigation-menu:data-open:zoom-in-95
          **:data-[slot=navigation-menu-link]:focus:outline-none
          **:data-[slot=navigation-menu-link]:focus:ring-0
        `,
        className,
      )}
      {...props}
    />
  )
}

export type NavigationMenuPositionerProps = NavigationMenuPrimitive.Positioner.Props & {}

export const NavigationMenuPositioner: React.FC<NavigationMenuPositionerProps> = ({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  ...props
}) => {
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className={cn(
          `
            transition-[top,left,right,bottom] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)]
            z-50 isolate
          `,

          className,
        )}
        {...props}
      >
        <NavigationMenuPrimitive.Popup
          className={cn(`
            text-popover-foreground outline-none rounded-md bg-popover ring-1 ring-foreground/10
            shadow-sm origin-[--transform-origin] transition-[opacity,width,height,transform]
            duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] relative
            data-ending-style:opacity-0 data-ending-style:scale-90 data-ending-style:duration-150
            data-starting-style:opacity-0 data-starting-style:scale-90
          `)}
        >
          <NavigationMenuPrimitive.Viewport className="size-full relative overflow-hidden" />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  )
}

export type NavigationMenuLinkProps = NavigationMenuPrimitive.Link.Props & {}

export const NavigationMenuLink: React.FC<NavigationMenuLinkProps> = ({ className, ...props }) => {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        `
          font-medium p-2 outline-none rounded-md flex flex-col gap-1 h-full transition-all
          duration-200
          [&_svg:not-[class*='text-']]:text-muted-foreground
          data-active:text-primary-text/90
          focus-visible:text-primary-text focus-visible:outline-2 focus-visible:outline-ring
          focus-visible:ring-3 focus-visible:ring-ring/90 focus-visible:scale-105
          hover:text-primary-text hover:scale-105
          [&_svg:not-[class*='size-']]:size-4
        `,

        className,
      )}
      {...props}
    />
  )
}

export type NavigationMenuIndicatorProps = React.ComponentPropsWithRef<
  typeof NavigationMenuPrimitive.Icon
> & {}

export const NavigationMenuIndicator: React.FC<NavigationMenuIndicatorProps> = ({
  className,
  ...props
}) => {
  return (
    <NavigationMenuPrimitive.Icon
      data-slot="navigation-menu-indicator"
      className={cn(
        `
          flex h-1.5 items-end top-full justify-center z-1 overflow-hidden
          data-[state=hidden]:animate-out data-[state=hidden]:fade-out
          data-[state=visible]:animate-in data-[state=visible]:fade-in
        `,

        className,
      )}
      {...props}
    >
      <div className="rounded-tl-sm bg-border size-2 shadow-md rotate-45 top-[60%] relative" />
    </NavigationMenuPrimitive.Icon>
  )
}
