//* Originally ported from: https://ui.shadcn.com

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cn } from "@bitcart/unocss-kit/utils"
import { type VariantProps } from "class-variance-authority"

import { buttonVariants } from "./button-variants"

export type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    expandOnHover?: boolean
  }

export const Button: React.FC<ButtonProps> = ({
  expandOnHover = false,
  size,
  variant,
  className,
  ...props
}) => {
  return (
    <ButtonPrimitive
      className={cn(buttonVariants({ variant, size, className }), {
        "hover:scale-102 sm:hover:scale-105": expandOnHover,
      })}
      data-slot="button"
      {...props}
    />
  )
}
