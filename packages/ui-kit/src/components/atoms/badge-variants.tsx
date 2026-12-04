import { cva } from "class-variance-authority"

export const badgeVariants = cva(
  `
    text-xs font-medium px-2 py-0.5 border rounded-full inline-flex shrink-0 gap-1 w-fit
    whitespace-nowrap transition-[color,box-shadow] items-center justify-center overflow-hidden
    aria-invalid:border-destructive aria-invalid:ring-destructive/20
    focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50
    [&>svg]:size-3 [&>svg]:pointer-events-none
    dark:aria-invalid:ring-destructive/40
  `,

  {
    variants: {
      variant: {
        default: "text-primary-foreground border-transparent bg-primary [a&]:hover:bg-primary/80",

        plain: `
          text-foreground bg-background
          [a&]:hover:text-accent-foreground [a&]:hover:bg-accent
        `,

        secondary: `
          text-secondary-foreground border-transparent bg-secondary
          [a&]:hover:bg-secondary/80
        `,

        accent: "text-accent-foreground border-transparent bg-accent [a&]:hover:bg-accent/80",

        // oxlint-disable better-unocss/no-restricted-classes -- `destructive-foreground` is red text, not text for this fill
        destructive: `
          text-white border-transparent bg-destructive
          dark:bg-destructive/60
          focus-visible:ring-destructive/20
          [a&]:hover:bg-destructive/90
          dark:focus-visible:ring-destructive/40
        `,
        // oxlint-enable better-unocss/no-restricted-classes

        outline: "text-foreground [a&]:hover:text-accent-foreground [a&]:hover:bg-accent",
      },
    },

    defaultVariants: {
      variant: "default",
    },
  },
)
