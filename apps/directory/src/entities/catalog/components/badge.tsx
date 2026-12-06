import { Badge } from "@bitcart/ui-kit/components"
import type { WithChildren } from "@bitcart/ui-kit/types"
import { cn } from "@bitcart/unocss-kit/utils"
import { cva, type VariantProps } from "class-variance-authority"

import type { CatalogEntryBadgeVariant } from "../types"

const catalogEntryBadgeVariants = cva("", {
  variants: {
    variant: {
      app: "text-pending border-pending/40",
      host: "text-success border-success/40",
      merchant: "text-warning border-warning/40",
      sponsor: "text-accent-foreground bg-accent",
      official: "text-primary-text border-primary/40",
    } satisfies Record<CatalogEntryBadgeVariant, string>,
  },
})

export type CatalogEntryBadgeProps = VariantProps<typeof catalogEntryBadgeVariants> &
  WithChildren & {}

export const CatalogEntryBadge: React.FC<CatalogEntryBadgeProps> = ({ variant, children }) => (
  <Badge variant="plain" className={cn(catalogEntryBadgeVariants({ variant }))}>
    {children}
  </Badge>
)
