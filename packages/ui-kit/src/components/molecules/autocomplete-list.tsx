//* Originally ported from: https://coss.com/ui

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { cn } from "@bitcart/unocss-kit/utils"

import { ScrollArea } from "./scroll-area"

export type AutocompleteListProps = AutocompletePrimitive.List.Props & {}

export const AutocompleteList: React.FC<AutocompleteListProps> = ({ className, ...props }) => {
  return (
    <ScrollArea scrollbarGutter scrollFade>
      <AutocompletePrimitive.List
        className={cn("not-empty:p-1 in-data-has-overflow-y:pe-3 not-empty:scroll-py-1", className)}
        data-slot="autocomplete-list"
        {...props}
      />
    </ScrollArea>
  )
}
