//* Originally ported from: https://ui.shadcn.com

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "@bitcart/unocss-kit/utils"
import { CheckIcon } from "lucide-react"

export type CheckboxProps = CheckboxPrimitive.Root.Props & {}

export const Checkbox: React.FC<CheckboxProps> = ({ className, ...props }) => {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        `
          peer outline-none border border-input rounded-sm flex shrink-0 size-4 shadow-xs
          transition-shadow items-center justify-center
          data-checked:text-primary-foreground data-checked:border-primary data-checked:bg-primary
          aria-invalid:border-destructive aria-invalid:ring-destructive/20
          focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50
          dark:bg-input/30
          disabled:opacity-50 disabled:cursor-not-allowed
          dark:data-checked:bg-primary
          dark:aria-invalid:ring-destructive/40
        `,

        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="text-current grid transition-none place-content-center"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
