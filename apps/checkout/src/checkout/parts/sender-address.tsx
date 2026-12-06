import { CHECKOUT_SENDER_ADDRESS_TESTID } from "@bitcart/qa"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"

import { useCheckout } from "../hooks"
import { MarkedValue } from "./copyable-value"

export const SenderAddress = ({ className }: { className?: string }) => {
  const { t } = useLingui()
  const { payment } = useCheckout("payment")

  return (
    payment.senderAddress !== null && (
      <div className={cn("px-3 py-2.5 rounded-xl bg-muted", className)}>
        <p className="text-xs text-muted-foreground">{t`Send from`}</p>

        <p
          data-testid={CHECKOUT_SENDER_ADDRESS_TESTID}
          className="text-sm font-mono mt-0.5 break-all text-balance"
        >
          <MarkedValue value={payment.senderAddress} isMarked />
        </p>

        <p className="text-xs text-muted-foreground mt-1">
          {t`Payments from other addresses won't be credited.`}
        </p>
      </div>
    )
  )
}
