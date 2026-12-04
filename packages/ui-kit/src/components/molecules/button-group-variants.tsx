import { cva } from "class-variance-authority"

export const buttonGroupVariants = cva(
  `
    flex w-fit items-stretch
    [&>input]:flex-1
    has-[>[data-slot=button-group]]:gap-2
    [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit
    [&>[data-slot=select-trigger]:last-of-type]:has-[>input[aria-hidden=true]:last-child]:rounded-r-md
    *:focus-visible:relative *:focus-visible:z-10
    *:hover:relative *:hover:z-10
  `,

  {
    variants: {
      orientation: {
        horizontal: `
          [&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:-ml-0.5
          [&>*:not(:last-child)]:rounded-r-none
        `,

        vertical: `
          flex-col
          [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:-mt-0.5
          [&>*:not(:last-child)]:rounded-b-none
        `,
      },
    },

    defaultVariants: {
      orientation: "horizontal",
    },
  },
)
