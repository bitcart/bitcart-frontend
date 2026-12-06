import type { ClassName } from "@bitcart/core/types"
import { Badge } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react"

import { useCheckout } from "../hooks"
import type { CheckoutFinalStatus } from "../model"
import { getReceiptStatusLabel } from "../receipt-status"

const STATUS_CLASS_NAMES: Record<CheckoutFinalStatus, ClassName> = {
  complete: "text-success bg-success/10",
  refunded: "text-warning bg-warning/10",
  expired: "text-muted-foreground bg-muted",
  invalid: "text-destructive-foreground bg-destructive/10",
  unknown: "text-muted-foreground bg-muted",
}

export const ReceiptStatusBadge = () => {
  const { i18n } = useLingui()
  const { status, exception } = useCheckout("status")

  return (
    <Badge variant="outline" className={cn("border-transparent", STATUS_CLASS_NAMES[status])}>
      {getReceiptStatusLabel(i18n, status, exception)}
    </Badge>
  )
}
