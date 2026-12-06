//* Originally ported from: https://coss.com/ui

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { cn } from "@bitcart/unocss-kit/utils"

export const Autocomplete: typeof AutocompletePrimitive.Root = AutocompletePrimitive.Root

export type AutocompleteCollectionProps = AutocompletePrimitive.Collection.Props & {}

export const AutocompleteCollection: React.FC<AutocompleteCollectionProps> = ({ ...props }) => {
  return <AutocompletePrimitive.Collection data-slot="autocomplete-collection" {...props} />
}

export type AutocompleteEmptyProps = AutocompletePrimitive.Empty.Props & {}

export const AutocompleteEmpty: React.FC<AutocompleteEmptyProps> = ({ className, ...props }) => {
  return (
    <AutocompletePrimitive.Empty
      className={cn(
        "text-base text-muted-foreground text-center sm:text-sm not-empty:p-2",
        className,
      )}
      data-slot="autocomplete-empty"
      {...props}
    />
  )
}

export type AutocompleteGroupProps = AutocompletePrimitive.Group.Props & {}

export const AutocompleteGroup: React.FC<AutocompleteGroupProps> = ({ className, ...props }) => {
  return (
    <AutocompletePrimitive.Group
      className={cn("[[role=group]+&]:mt-1.5", className)}
      data-slot="autocomplete-group"
      {...props}
    />
  )
}

export type AutocompleteGroupLabelProps = AutocompletePrimitive.GroupLabel.Props & {}

export const AutocompleteGroupLabel: React.FC<AutocompleteGroupLabelProps> = ({
  className,
  ...props
}) => {
  return (
    <AutocompletePrimitive.GroupLabel
      className={cn("text-xs text-muted-foreground font-medium px-2 py-1.5", className)}
      data-slot="autocomplete-group-label"
      {...props}
    />
  )
}

export type AutocompleteItemProps = AutocompletePrimitive.Item.Props & {}

export const AutocompleteItem: React.FC<AutocompleteItemProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <AutocompletePrimitive.Item
      className={cn(
        `
          text-base px-2 py-1 outline-none rounded-sm flex min-h-8 cursor-default select-none
          items-center
          sm:text-sm sm:min-h-7
          data-highlighted:text-accent-foreground data-highlighted:bg-accent
          data-disabled:opacity-64 data-disabled:pointer-events-none
        `,

        className,
      )}
      data-slot="autocomplete-item"
      {...props}
    >
      {children}
    </AutocompletePrimitive.Item>
  )
}

export type AutocompleteRowProps = AutocompletePrimitive.Row.Props & {}

export const AutocompleteRow: React.FC<AutocompleteRowProps> = ({ className, ...props }) => {
  return <AutocompletePrimitive.Row className={className} data-slot="autocomplete-row" {...props} />
}

export type AutocompleteSeparatorProps = AutocompletePrimitive.Separator.Props & {}

export const AutocompleteSeparator: React.FC<AutocompleteSeparatorProps> = ({
  className,
  ...props
}) => {
  return (
    <AutocompletePrimitive.Separator
      className={cn("mx-2 my-1 bg-border h-px last:hidden", className)}
      data-slot="autocomplete-separator"
      {...props}
    />
  )
}

export type AutocompleteStatusProps = AutocompletePrimitive.Status.Props & {}

export const AutocompleteStatus: React.FC<AutocompleteStatusProps> = ({ className, ...props }) => {
  return (
    <AutocompletePrimitive.Status
      className={cn(
        "text-xs text-muted-foreground font-medium px-3 py-2 empty:m-0 empty:p-0",
        className,
      )}
      data-slot="autocomplete-status"
      {...props}
    />
  )
}

export type AutocompleteTriggerProps = AutocompletePrimitive.Trigger.Props & {}

export const AutocompleteTrigger: React.FC<AutocompleteTriggerProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <AutocompletePrimitive.Trigger
      className={className}
      data-slot="autocomplete-trigger"
      {...props}
    >
      {children}
    </AutocompletePrimitive.Trigger>
  )
}

export type AutocompleteValueProps = AutocompletePrimitive.Value.Props & {}

export const AutocompleteValue: React.FC<AutocompleteValueProps> = ({ ...props }) => {
  return <AutocompletePrimitive.Value data-slot="autocomplete-value" {...props} />
}
