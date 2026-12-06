import { CHECKOUT_METHOD_HINT_TESTID } from "@bitcart/qa"
import { cn } from "@bitcart/unocss-kit/utils"
import { InfoIcon } from "lucide-react"

import { useCheckout } from "../hooks"

export const MethodHint = ({ className }: { className?: string }) => {
  const { hint } = useCheckout("payment").payment

  return (
    hint !== null && (
      <p
        data-testid={CHECKOUT_METHOD_HINT_TESTID}
        className={cn(
          "text-xs text-muted-foreground flex gap-2 whitespace-pre-line items-start",
          className,
        )}
      >
        <InfoIcon aria-hidden className="mt-0.5 shrink-0 size-3.5" />
        <span className="min-w-0 break-words">{hint}</span>
      </p>
    )
  )
}
