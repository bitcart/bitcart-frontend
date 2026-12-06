//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"

export type LabelProps = React.ComponentProps<"label"> & {}

export const Label: React.FC<LabelProps> = ({ className, htmlFor, ...props }) => {
  return (
    <label
      data-slot="label"
      htmlFor={htmlFor}
      className={cn(
        `
          text-sm leading-none font-medium flex gap-2 select-none items-center
          group-data-[disabled=true]:opacity-50 group-data-[disabled=true]:pointer-events-none
          peer-disabled:opacity-50 peer-disabled:cursor-not-allowed
        `,

        className,
      )}
      {...props}
    />
  )
}
