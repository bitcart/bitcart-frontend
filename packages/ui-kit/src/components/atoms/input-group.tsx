//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"
import { type VariantProps } from "class-variance-authority"
import { useCallback } from "react"

import { Button } from "./button"
import { Input, type InputProps } from "./input"
import { inputGroupAddonVariants, inputGroupButtonVariants } from "./input-group-variants"
import { Textarea } from "./textarea"

export type InputGroupProps = React.ComponentProps<"div"> & {}

export const InputGroup: React.FC<InputGroupProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        `
          group/input-group outline-none border-2 border-input rounded-md bg-background flex h-11
          min-w-0 w-full shadow-xs transition-[color,box-shadow] items-center relative
          has-[[data-slot][aria-invalid=true]]:border-destructive
          has-[[data-slot][aria-invalid=true]]:ring-destructive/20
          has-[[data-slot=input-group-control]:focus-visible]:border-ring
          has-[[data-slot=input-group-control]:focus-visible]:ring-[3px]
          has-[[data-slot=input-group-control]:focus-visible]:ring-ring
          dark:bg-input/30
          has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:h-auto
          has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:h-auto
          has-[>textarea]:h-auto
          [&>[data-slot=input-control]>input]:has-[>[data-align=block-end]]:pt-3
          [&>[data-slot=input-control]>input]:has-[>[data-align=block-start]]:pb-3
          [&>[data-slot=input-control]>input]:has-[>[data-align=inline-end]]:pr-2
          [&>[data-slot=input-control]>input]:has-[>[data-align=inline-start]]:pl-2
          dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40
        `,

        className,
      )}
      {...props}
    />
  )
}

export type InputGroupAddonProps = React.ComponentProps<"div"> &
  VariantProps<typeof inputGroupAddonVariants> & {}

export const InputGroupAddon: React.FC<InputGroupAddonProps> = ({
  className,
  align = "inline-start",
  ...props
}) => {
  const handleInputFocus = useCallback(
    (e: React.MouseEvent<HTMLDivElement> | React.KeyboardEvent<HTMLDivElement>) => {
      if (!(e.target as HTMLElement).closest("button")) {
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }
    },

    [],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter") {
        handleInputFocus(e)
      }
    },

    [handleInputFocus],
  )

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={handleInputFocus}
      onKeyDown={handleKeyDown}
      {...props}
    />
  )
}

export type InputGroupButtonProps = Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants> & {}

export const InputGroupButton: React.FC<InputGroupButtonProps> = ({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}) => {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

export type InputGroupTextProps = React.ComponentProps<"span"> & {}

export const InputGroupText: React.FC<InputGroupTextProps> = ({ className, ...props }) => {
  return (
    <span
      className={cn(
        `
          text-sm text-muted-foreground flex gap-2 items-center
          [&_svg:not-[class*='size-']]:size-4
          [&_svg]:pointer-events-none
        `,

        className,
      )}
      {...props}
    />
  )
}

export type InputGroupInputProps = InputProps & {}

export const InputGroupInput: React.FC<InputGroupInputProps> = ({ className, ...props }) => {
  return (
    <Input
      unstyled
      data-slot="input-group-control"
      className={cn(
        `
          border-0 rounded-none bg-transparent flex-1 shadow-none
          dark:bg-transparent
          focus-visible:ring-0
        `,

        className,
      )}
      {...props}
    />
  )
}

export type InputGroupTextareaProps = React.ComponentProps<"textarea"> & {}

export const InputGroupTextarea: React.FC<InputGroupTextareaProps> = ({ className, ...props }) => {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        `
          py-3 border-0 rounded-none bg-transparent flex-1 resize-none shadow-none
          dark:bg-transparent
          focus-visible:ring-0
        `,

        className,
      )}
      {...props}
    />
  )
}
