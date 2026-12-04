import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

/**
 * Floating Action Button.
 *
 * Mostly based on Material 3 specs, but with some modifications
 * inspired by Liquid Glass and its glass-like predecessors.
 *
 * @see https://m3.material.io/components/floating-action-button/specs
 */
const floatingActionButtonVariants = cva(
  `
    text-foreground outline-none border-1 border-input/80 border-b-none flex shrink-0 cursor-pointer
    elevation-2 shadow-foreground/25 transition-all duration-200 items-center justify-center
    disabled:text-muted-foreground disabled:border-none disabled:cursor-not-allowed
    disabled:pointer-events-none disabled:shadow-foreground/15
    focus-visible:outline-2 focus-visible:outline-ring focus-visible:border-ring
    focus-visible:border-none focus-visible:ring-3 focus-visible:ring-ring
    active:border-none active:bg-background
    not-active:glassy
    [&_svg]:shrink-0 [&_svg]:pointer-events-none
  `,

  {
    variants: {
      size: {
        sm: "rounded-4 size-14 [&_svg]:size-6",
        default: "rounded-5 size-20 [&_svg]:size-7",
      },
    },

    defaultVariants: {
      size: "default",
    },
  },
)

export type FloatingActionButtonProps = Pick<
  ButtonPrimitive.Props,
  "children" | "className" | "disabled"
> &
  VariantProps<typeof floatingActionButtonVariants> & {}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  size,
  className,
  ...props
}) => {
  return (
    <ButtonPrimitive
      className={floatingActionButtonVariants({ size, className })}
      data-slot="button"
      {...props}
    />
  )
}
