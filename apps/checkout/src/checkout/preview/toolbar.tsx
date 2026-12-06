import { ToggleGroup, type ToggleGroupProps } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"

export const PreviewToggleGroup = ({ className, ...props }: ToggleGroupProps) => (
  <ToggleGroup
    variant="outline"
    className={cn("flex-wrap gap-1 max-w-full [&>*]:ml-0! [&>*]:rounded-md!", className)}
    {...props}
  />
)
