//* Originally ported from: https://ui.shadcn.com

import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "@bitcart/unocss-kit/utils"
import { CheckIcon, ChevronDownIcon } from "lucide-react"

import { SelectScrollDownButton, SelectScrollUpButton } from "../atoms/select"

export type SelectTriggerProps = SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
}

export const SelectTrigger: React.FC<SelectTriggerProps> = ({
  className,
  size = "default",
  children,
  ...props
}) => {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        `
          text-sm px-3 py-2 outline-none border-2 border-input rounded-md bg-background/30 flex
          gap-2 w-full cursor-pointer whitespace-nowrap shadow-xs transition-[color,box-shadow]
          items-center justify-between
          [&_svg:not-[class*='text-']]:text-muted-foreground
          data-placeholder:text-muted-foreground
          md:py-3
          aria-invalid:border-destructive aria-invalid:ring-destructive/20
          focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50
          dark:bg-input/30
          disabled:opacity-50 disabled:cursor-not-allowed
          [&_svg]:shrink-0 [&_svg]:pointer-events-none
          [&_svg:not-[class*='size-']]:size-4
          data-[size=default]:h-11
          data-[size=sm]:h-9
          dark:hover:bg-input/50
          *:data-[slot=select-value]:flex *:data-[slot=select-value]:gap-2
          *:data-[slot=select-value]:items-center *:data-[slot=select-value]:line-clamp-1
          dark:aria-invalid:ring-destructive/40
        `,

        className,
      )}
      {...props}
    >
      {children}

      <SelectPrimitive.Icon>
        <ChevronDownIcon className="opacity-50 size-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export type SelectContentProps = SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {}

export const SelectContent: React.FC<SelectContentProps> = ({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}) => {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="select-none z-50 isolate"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            `
              text-popover-foreground p-1 border-2 rounded-md bg-popover max-h-[--available-height]
              min-w-[max(var(--anchor-width),8rem)] shadow-md origin-[--transform-origin] relative
              z-50 overflow-x-hidden overflow-y-auto bg-clip-padding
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
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export type SelectItemProps = SelectPrimitive.Item.Props & {}

export const SelectItem: React.FC<SelectItemProps> = ({ className, children, ...props }) => {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        `
          text-sm py-1.5 pl-2 pr-8 outline-hidden rounded-sm flex gap-2 w-full cursor-default
          select-none items-center relative
          [&_svg:not-[class*='text-']]:text-muted-foreground
          focus:text-accent-foreground focus:bg-accent
          data-disabled:opacity-50 data-disabled:pointer-events-none
          [&_svg]:shrink-0 [&_svg]:pointer-events-none
          [&_svg:not-[class*='size-']]:size-4
        `,

        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>

      <SelectPrimitive.ItemIndicator
        render={
          <span
            data-slot="select-item-indicator"
            className="flex size-4 pointer-events-none items-center right-2 justify-center absolute"
          />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}
