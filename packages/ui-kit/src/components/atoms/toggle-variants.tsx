import { cva } from "class-variance-authority"

export const toggleVariants = cva(
  `
    text-sm text-muted-foreground font-medium outline-none rounded-md inline-flex shrink-0 gap-2
    cursor-pointer select-none whitespace-nowrap transition-all duration-200 items-center
    justify-center relative
    data-pressed:text-accent-foreground data-pressed:bg-accent
    hover:text-accent-foreground hover:bg-accent/40
    focus-visible:outline-2 focus-visible:outline-ring focus-visible:border-ring
    focus-visible:ring-3 focus-visible:ring-ring/90
    disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    [&_svg]:shrink-0 [&_svg]:pointer-events-none
    [&_svg:not-[class*='size-']]:size-4
    after:absolute
    pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11
  `,

  {
    variants: {
      variant: {
        default: "border-2 border-transparent bg-transparent",
        outline: "border-2 border-input bg-transparent shadow-xs hover:border-ring",
      },

      size: {
        sm: "px-2.5 h-7 min-w-7",
        default: "px-3 h-9 min-w-9",
        lg: "px-4 h-10 min-w-10",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)
