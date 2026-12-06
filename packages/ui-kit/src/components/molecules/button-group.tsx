//* Originally ported from: https://ui.shadcn.com

import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "@bitcart/unocss-kit/utils"
import { type VariantProps } from "class-variance-authority"

import { Separator } from "../atoms/separator"
import { buttonGroupVariants } from "./button-group-variants"

export type ButtonGroupProps = React.ComponentProps<"div"> &
  VariantProps<typeof buttonGroupVariants> & {}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({ className, orientation, ...props }) => {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

export type ButtonGroupTextProps = useRender.ComponentProps<"div">

export const ButtonGroupText: React.FC<ButtonGroupTextProps> = ({
  className,
  render,
  ...props
}) => {
  const element = useRender({
    defaultTagName: "div",

    props: mergeProps<"div">(
      {
        className: cn(
          `
            text-sm font-medium px-4 border-2 border-input rounded-md bg-muted flex gap-2
            whitespace-nowrap shadow-xs items-center
            [&_svg:not-[class*='size-']]:size-4
            [&_svg]:pointer-events-none
          `,

          className,
        ),
      },

      props,
    ),

    render,
    state: { slot: "button-group-text" },
  })

  return element
}

export type ButtonGroupSeparatorProps = React.ComponentProps<typeof Separator> & {}

export const ButtonGroupSeparator: React.FC<ButtonGroupSeparatorProps> = ({
  className,
  orientation = "vertical",
  ...props
}) => {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "bg-input self-stretch relative m-0! data-[orientation=vertical]:h-auto",
        className,
      )}
      {...props}
    />
  )
}
