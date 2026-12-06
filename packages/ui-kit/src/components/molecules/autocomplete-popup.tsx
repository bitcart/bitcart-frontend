//* Originally ported from: https://coss.com/ui

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { cn } from "@bitcart/unocss-kit/utils"

export type AutocompletePopupProps = AutocompletePrimitive.Popup.Props &
  Partial<
    Pick<
      AutocompletePrimitive.Positioner.Props,
      "align" | "sideOffset" | "alignOffset" | "side" | "anchor"
    >
  > & {}

export const AutocompletePopup: React.FC<AutocompletePopupProps> = ({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  align = "start",
  anchor,
  ...props
}) => {
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="select-none z-50"
        data-slot="autocomplete-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <span
          className={cn(
            `
              border rounded-lg bg-popover flex max-h-full max-w-[--available-width]
              min-w-[--anchor-width] shadow-lg/5 origin-[--transform-origin]
              transition-[scale,opacity] relative
              before:rounded-[calc(var(--radius-lg)-1px)] before:pointer-events-none
              before:shadow-[0_1px_black/4%] before:inset-0 before:absolute
              not-dark:bg-clip-padding
              dark:before:shadow-[0_-1px_white/6%]
            `,

            className,
          )}
        >
          <AutocompletePrimitive.Popup
            className={cn(`
              text-foreground flex flex-1 flex-col max-h-[min(var(--available-height),23rem)]
            `)}
            data-slot="autocomplete-popup"
            {...props}
          >
            {children}
          </AutocompletePrimitive.Popup>
        </span>
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  )
}
