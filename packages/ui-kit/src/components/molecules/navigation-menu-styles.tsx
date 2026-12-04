import { cva } from "class-variance-authority"

export const navigationMenuTriggerStyle = cva(
  `
    group text-sm font-medium px-4 py-2 outline-none rounded-md bg-background inline-flex h-9 w-max
    transition-[color,box-shadow] items-center justify-center
    data-open:text-accent-foreground data-open:bg-accent/50
    data-popup-open:text-accent-foreground data-popup-open:bg-accent/50
    focus:text-accent-foreground focus:bg-accent
    hover:text-accent-foreground hover:bg-accent
    focus-visible:outline-1 focus-visible:ring-[3px] focus-visible:ring-ring/50
    disabled:opacity-50 disabled:pointer-events-none
    data-open:focus:bg-accent
    data-open:hover:bg-accent
    data-popup-open:focus:bg-accent
    data-popup-open:hover:bg-accent
  `,
)
