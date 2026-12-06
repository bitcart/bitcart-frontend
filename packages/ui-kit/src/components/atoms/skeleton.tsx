//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"

export type SkeletonProps = React.ComponentProps<"div"> & {}

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => (
  <div
    data-slot="skeleton"
    className={cn("rounded-md bg-accent animate-pulse", className)}
    {...props}
  />
)
