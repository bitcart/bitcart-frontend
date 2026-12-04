import { cva } from "class-variance-authority"

export const fieldVariants = cva(
  "group/field flex gap-3 w-full data-[invalid=true]:text-destructive-foreground",

  {
    variants: {
      orientation: {
        vertical: ["flex-col [&>.sr-only]:w-auto *:w-full"],

        horizontal: [
          "flex-row items-center",
          "*:data-[slot=field-label]:flex-auto",

          `
            has-[>[data-slot=field-content]]:items-start
            [&>[role=checkbox],&>[role=radio]]:has-[>[data-slot=field-content]]:mt-px
          `,
        ],

        responsive: [
          `
            flex-col
            @md/field-group:flex-row @md/field-group:items-center
            [&>.sr-only]:w-auto
            *:w-full
            @md/field-group:[&>*]:w-auto
          `,

          "@md/field-group:[&>[data-slot=field-label]]:flex-auto",

          `
            @md/field-group:has-[>[data-slot=field-content]]:items-start
            @md/field-group:[&>[role=checkbox],&>[role=radio]]:has-[>[data-slot=field-content]]:mt-px
          `,
        ],
      },
    },

    defaultVariants: {
      orientation: "vertical",
    },
  },
)
