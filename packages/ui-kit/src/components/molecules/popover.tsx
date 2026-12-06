//* Originally ported from: https://ui.shadcn.com

import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "@bitcart/unocss-kit/utils"

import { PopoverBackdrop } from "../atoms/popover"

export type PopoverContentProps = PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> & {
    keepPortalMounted?: boolean
  }

export const PopoverContent: React.FC<PopoverContentProps> = ({
  className,
  align = "center",
  alignOffset = 0,
  keepPortalMounted = true,
  side = "bottom",
  sideOffset = 4,
  ...props
}) => {
  return (
    <PopoverPrimitive.Portal keepMounted={keepPortalMounted}>
      <PopoverBackdrop />

      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="z-50 isolate"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            `
              text-popover-foreground p-4 outline-hidden border rounded-md bg-popover w-72 shadow-md
              origin-[--transform-origin] z-50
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
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}
