import { cva } from "class-variance-authority"

export const inputGroupAddonVariants = cva(
  `
    text-sm text-muted-foreground font-medium py-1.5 flex gap-2 h-auto cursor-text select-none
    items-center justify-center
    [&>kbd]:rounded-[calc(var(--radius)-5px)]
    group-data-[disabled=true]/input-group:opacity-50
    [&>svg:not-[class*='size-']]:size-4
  `,

  {
    variants: {
      align: {
        "inline-start": "pl-3 order-first has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end": "pr-3 order-last has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",

        "block-start": `
          [.border-b]:pb-3
          px-3 pt-3 w-full justify-start order-first
          group-has-[>input]/input-group:pt-2.5
        `,

        "block-end": `
          [.border-t]:pt-3
          px-3 pb-3 w-full justify-start order-last
          group-has-[>input]/input-group:pb-2.5
        `,
      },
    },

    defaultVariants: {
      align: "inline-start",
    },
  },
)

export const inputGroupButtonVariants = cva("text-sm flex gap-2 shadow-none items-center", {
  variants: {
    size: {
      xs: `
        px-2 rounded-[calc(var(--radius)-5px)] gap-1 h-6
        has-[>svg]:px-2
        [&>svg:not-[class*='size-']]:size-3.5
      `,

      sm: "px-2.5 rounded-md gap-1.5 h-8 has-[>svg]:px-2.5",
      "icon-xs": "p-0 rounded-[calc(var(--radius)-5px)] size-6 has-[>svg]:p-0",
      "icon-sm": "p-0 size-8 has-[>svg]:p-0",
    },
  },

  defaultVariants: {
    size: "xs",
  },
})
