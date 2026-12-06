//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"

export type TextareaProps = React.ComponentProps<"textarea"> & {}

export const Textarea: React.FC<TextareaProps> = ({ className, ...props }) => {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        `
          text-base px-3 py-2 outline-none border-2 border-input rounded-md bg-background/30 flex
          min-h-20 w-full resize-y shadow-xs transition-[color,box-shadow] field-sizing-fixed
          md:text-sm md:py-3
          placeholder:text-muted-foreground/80
          aria-invalid:border-destructive aria-invalid:ring-destructive/20
          focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50
          dark:bg-input/30
          disabled:opacity-50 disabled:cursor-not-allowed
          dark:aria-invalid:ring-destructive/40
        `,

        className,
      )}
      {...props}
    />
  )
}
