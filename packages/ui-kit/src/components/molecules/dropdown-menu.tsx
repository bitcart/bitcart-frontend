//* Originally ported from: https://ui.shadcn.com

import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { cn } from "@bitcart/unocss-kit/utils"
import { CheckIcon, ChevronRightIcon } from "lucide-react"

import { DropdownMenuBackdrop } from "../atoms/dropdown-menu"

export type DropdownMenuContentProps = MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    keepPortalMounted?: boolean
  }

export const DropdownMenuContent: React.FC<DropdownMenuContentProps> = ({
  className,
  align = "start",
  alignOffset = 0,
  keepPortalMounted = true,
  side = "bottom",
  sideOffset = 4,
  ...props
}) => {
  return (
    <MenuPrimitive.Portal keepMounted={keepPortalMounted}>
      <DropdownMenuBackdrop />

      <MenuPrimitive.Positioner
        className="outline-none z-50 isolate"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            `
              text-popover-foreground p-2 border rounded-md bg-popover max-h-[--available-height]
              min-w-[8rem] shadow-md origin-[--transform-origin] z-50 overflow-x-hidden
              overflow-y-auto
              data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95
              data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95
              data-[side=bottom]:slide-in-from-top-2
              data-[side=left]:slide-in-from-right-2
              data-[side=right]:slide-in-from-left-2
              data-[side=top]:slide-in-from-bottom-2
            `,

            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export type DropdownMenuCheckboxItemProps = MenuPrimitive.CheckboxItem.Props & {}

export const DropdownMenuCheckboxItem: React.FC<DropdownMenuCheckboxItemProps> = ({
  className,
  children,
  checked,
  ...props
}) => {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        `
          text-sm py-1.5 pl-8 pr-2 outline-hidden rounded-sm flex gap-2 cursor-default select-none
          items-center relative
          focus:text-accent-foreground focus:bg-accent
          data-disabled:opacity-50 data-disabled:pointer-events-none
          [&_svg]:shrink-0 [&_svg]:pointer-events-none
          [&_svg:not-[class*='size-']]:size-4
        `,

        className,
      )}
      checked={checked}
      {...props}
    >
      <span
        className={"flex size-3.5 pointer-events-none items-center left-2 justify-center absolute"}
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon className="size-4" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>

      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

export type DropdownMenuRadioItemProps = MenuPrimitive.RadioItem.Props & {}

export const DropdownMenuRadioItem: React.FC<DropdownMenuRadioItemProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        `
          text-sm py-1.5 pl-8 pr-2 outline-hidden rounded-sm flex gap-2 cursor-default select-none
          items-center relative
          focus:text-accent-foreground focus:bg-accent
          data-disabled:opacity-50 data-disabled:pointer-events-none
          [&_svg]:shrink-0 [&_svg]:pointer-events-none
          [&_svg:not-[class*='size-']]:size-4
        `,

        className,
      )}
      {...props}
    >
      <span
        className={"flex size-3.5 pointer-events-none items-center left-2 justify-center absolute"}
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon className="size-4" />
        </MenuPrimitive.RadioItemIndicator>
      </span>

      {children}
    </MenuPrimitive.RadioItem>
  )
}

export type DropdownMenuSubTriggerProps = MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}

export const DropdownMenuSubTrigger: React.FC<DropdownMenuSubTriggerProps> = ({
  className,
  inset,
  children,
  ...props
}) => {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        `
          text-sm px-2 py-1.5 outline-hidden rounded-sm flex gap-2 cursor-default select-none
          items-center
          [&_svg:not-[class*='text-']]:text-muted-foreground
          data-open:text-accent-foreground data-open:bg-accent
          data-popup-open:text-accent-foreground data-popup-open:bg-accent
          data-[inset]:pl-8
          focus:bg-accent
          hover:bg-accent
          [&_svg]:shrink-0 [&_svg]:pointer-events-none
          [&_svg:not-[class*='size-']]:size-4
        `,

        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto size-4" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

export type DropdownMenuSubContentProps = React.ComponentProps<typeof DropdownMenuContent> & {}

export const DropdownMenuSubContent: React.FC<DropdownMenuSubContentProps> = ({
  className,
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  ...props
}) => {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        `
          text-popover-foreground p-1 rounded-md bg-popover min-w-[96px] w-auto ring-1
          ring-foreground/10 shadow-lg
        `,
        className,
      )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}
