//* Originally ported from: https://ui.shadcn.com

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { cn } from "@bitcart/unocss-kit/utils"
import { ChevronDownIcon } from "lucide-react"

const defaultChevronElement = (
  <ChevronDownIcon
    className={cn(`
      chevron text-muted-foreground shrink-0 size-4 pointer-events-none transition-transform
      duration-200
      sm:size-5
    `)}
  />
)

export type AccordionTriggerProps = AccordionPrimitive.Trigger.Props & {
  chevronElement?: React.ReactElement
  underlineOnHover?: boolean
}

export const AccordionTrigger: React.FC<AccordionTriggerProps> = ({
  chevronElement = defaultChevronElement,
  underlineOnHover = false,
  className,
  children,
  ...props
}) => {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          `
            text-sm font-medium py-4 text-left outline-none rounded-lg flex flex-1 gap-4
            transition-all items-start justify-between
            focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50
            disabled:opacity-50 disabled:pointer-events-none
            [&[aria-expanded=true]_svg.chevron]:rotate-180
          `,

          `
            in-[[data-variant=divided]]:px-3 in-[[data-variant=divided]]:rounded-md
            in-[[data-variant=divided]]:-mx-3
            in-[[data-variant=cards]]:focus-visible:ring-inset
          `,

          { "hover:underline": underlineOnHover },
          className,
        )}
        {...props}
      >
        {children}

        {chevronElement}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}
