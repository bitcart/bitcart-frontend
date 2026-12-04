import { cva } from "class-variance-authority"

export const alertVariants = cva(
  `
    text-sm px-4 py-3 border rounded-lg gap-y-0.5 grid grid-cols-[0_1fr] w-full items-start relative
    [&>svg]:text-current [&>svg]:size-4 [&>svg]:translate-y-0.5
    has-[>svg]:gap-x-3 has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr]
  `,

  {
    variants: {
      variant: {
        default: "text-card-foreground bg-card",
        accent: "text-accent-foreground bg-accent",

        destructive: `
          text-destructive-foreground bg-card
          [&>svg]:text-current
          *:data-[slot=alert-description]:text-destructive-foreground/90
        `,
      },
    },

    defaultVariants: {
      variant: "default",
    },
  },
)
