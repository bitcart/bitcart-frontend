//* Originally ported from: https://ui.shadcn.com

import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "@bitcart/unocss-kit/utils"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"

export type SelectProps<
  Value,
  Multiple extends boolean | undefined = false,
> = SelectPrimitive.Root.Props<Value, Multiple> & {}

export const Select = <Value, Multiple extends boolean | undefined = false>({
  ...props
}: SelectProps<Value, Multiple>) => {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

export type SelectGroupProps = SelectPrimitive.Group.Props & {}

export const SelectGroup: React.FC<SelectGroupProps> = ({ className, ...props }) => {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("p-1 scroll-my-1", className)}
      {...props}
    />
  )
}

export type SelectValueProps = SelectPrimitive.Value.Props & {}

export const SelectValue: React.FC<SelectValueProps> = ({ className, ...props }) => {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("text-left flex flex-1", className)}
      {...props}
    />
  )
}

export type SelectLabelProps = SelectPrimitive.Label.Props & {}

export const SelectLabel: React.FC<SelectLabelProps> = ({ className, ...props }) => {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(
        `
          text-sm leading-none font-medium inline-flex gap-2 cursor-default select-none items-center
        `,
        className,
      )}
      {...props}
    />
  )
}

export type SelectGroupLabelProps = SelectPrimitive.GroupLabel.Props & {}

export const SelectGroupLabel: React.FC<SelectGroupLabelProps> = ({ className, ...props }) => {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-group-label"
      className={cn("text-xs text-muted-foreground px-2 py-1.5", className)}
      {...props}
    />
  )
}

export type SelectSeparatorProps = SelectPrimitive.Separator.Props & {}

export const SelectSeparator: React.FC<SelectSeparatorProps> = ({ className, ...props }) => {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("my-1 bg-border h-px pointer-events-none -mx-1", className)}
      {...props}
    />
  )
}

export type SelectScrollUpButtonProps = React.ComponentProps<
  typeof SelectPrimitive.ScrollUpArrow
> & {}

export const SelectScrollUpButton: React.FC<SelectScrollUpButtonProps> = ({
  className,
  ...props
}) => {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "py-1 bg-popover flex w-full cursor-default items-center top-0 justify-center z-10",
        className,
      )}
      {...props}
    >
      <ChevronUpIcon className="size-4" />
    </SelectPrimitive.ScrollUpArrow>
  )
}

export type SelectScrollDownButtonProps = React.ComponentProps<
  typeof SelectPrimitive.ScrollDownArrow
> & {}

export const SelectScrollDownButton: React.FC<SelectScrollDownButtonProps> = ({
  className,
  ...props
}) => {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "py-1 bg-popover flex w-full cursor-default items-center bottom-0 justify-center z-10",
        className,
      )}
      {...props}
    >
      <ChevronDownIcon className="size-4" />
    </SelectPrimitive.ScrollDownArrow>
  )
}
