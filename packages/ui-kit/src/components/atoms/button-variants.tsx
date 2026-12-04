import { cva } from "class-variance-authority"

export const buttonVariants = cva(
  `
    font-medium outline-none inline-flex shrink-0 gap-2 cursor-pointer whitespace-nowrap
    transition-all duration-200 items-center justify-center
    focus-visible:outline-2 focus-visible:outline-ring focus-visible:border-ring
    focus-visible:ring-3 focus-visible:ring-ring/90
    aria-invalid:border-destructive aria-invalid:ring-destructive/20
    disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    [&_svg]:shrink-0 [&_svg]:pointer-events-none
    [&_svg:not-[class*='size-']]:size-4
    dark:aria-invalid:ring-destructive/40
  `,

  {
    variants: {
      variant: {
        default:
          "text-primary-foreground bg-primary focus-visible:bg-primary/80 hover:bg-primary/80",

        // oxlint-disable better-unocss/no-restricted-classes -- text on its own `primary-foreground` fill
        white: `
          text-primary bg-primary-foreground
          focus-visible:bg-primary-foreground/90
          hover:bg-primary-foreground/90
        `,
        // oxlint-enable better-unocss/no-restricted-classes

        secondary: `
          text-secondary-foreground bg-secondary
          focus-visible:bg-secondary/80
          hover:bg-secondary/80
        `,

        accent: "text-accent-foreground bg-accent focus-visible:bg-accent/80 hover:bg-accent/80",

        // oxlint-disable better-unocss/no-restricted-classes -- `destructive-foreground` is red text, not text for this fill
        destructive: `
          text-white bg-destructive
          dark:bg-destructive/60
          focus-visible:bg-destructive/90 focus-visible:ring-destructive/20
          hover:bg-destructive/90
          dark:focus-visible:ring-destructive/40
        `,
        // oxlint-enable better-unocss/no-restricted-classes

        outline: `
          text-muted-foreground border-2 border-input bg-transparent shadow-xs
          focus-visible:text-primary-text focus-visible:border-ring focus-visible:bg-accent/40
          hover:text-primary-text hover:border-ring hover:bg-accent/40
        `,

        ghost: `
          focus-visible:text-primary-text focus-visible:bg-muted
          focus:text-primary-text
          hover:text-primary-text hover:bg-muted
          [&_svg:not-[class*='hover:text-']]:hover:text-primary-text
        `,

        link: `
          text-primary-text font-semibold underline-offset-3
          focus-visible:underline focus-visible:filter-brightness-70
          hover:underline hover:filter-brightness-70
          dark:focus-visible:filter-brightness-130
          dark:hover:filter-brightness-130
        `,
      },

      size: {
        inline: "font-size-inherit h-fit",

        sm: `
          text-sm px-3 py-1.4 pb-1.6 rounded-md gap-1.5 h-7
          [&_svg:not-[class*='size-']]:size-3
          sm:h-7.8
        `,

        default: `
          text-sm px-4 py-2 rounded-md h-9
          has-[>svg]:px-4.5
          [&_svg:not-[class*='size-']]:size-4
        `,

        lg: `
          text-sm font-semibold px-6 py-3 rounded-md h-10
          [&_svg:not-[class*='size-']]:size-4
          md:h-11
        `,

        xl: `
          text-sm font-semibold px-6 py-4 rounded-lg h-12
          md:text-base md:h-14
          lg:px-8
          [&_svg:not-[class*='size-']]:size-4
          [&_svg:not-[class*='size-']]:md:size-5
        `,

        "icon-sm": "p-2 rounded-md size-8 [&_svg:not-[class*='size-']]:size-3",
        icon: "p-2 rounded-md size-9 [&_svg:not-[class*='size-']]:size-4",
        "icon-lg": "p-2 rounded-md size-10 [&_svg:not-[class*='size-']]:size-5",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)
