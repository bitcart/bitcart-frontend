import { CHECKOUT_AMOUNT_TESTID } from "@bitcart/qa"
import { FittedText } from "@bitcart/ui-kit/components"
import { Plural, useLingui } from "@lingui/react/macro"
import { CircleCheckIcon, CircleDashedIcon } from "lucide-react"

import { useAmountFormat } from "../amount-format"
import { CHECKOUT_FIT_STEPS } from "../fit-steps"
import { useCheckout } from "../hooks"
import { PaymentAmount } from "./payment-amount"

export const PartialPaymentProgress = ({
  className,
  showAmountDue = true,
}: {
  className?: string
  showAmountDue?: boolean
}) => {
  const { t } = useLingui()
  const { payment } = useCheckout("payment")
  const format = useAmountFormat()

  if (!payment.partial) {
    return null
  } else {
    const transfers = payment.partial.received.length

    return (
      <div className={className}>
        <div className="text-sm flex gap-2.5 items-center">
          <CircleCheckIcon aria-hidden className="text-success shrink-0 size-4" />

          <span className="text-muted-foreground flex-1">
            {transfers > 1 ? (
              <Plural value={transfers} one="# payment" other="# payments" />
            ) : (
              t`Received`
            )}
          </span>

          <span className="text-muted-foreground font-mono">
            {format.crypto(payment.partial.paid, payment.symbol)}
          </span>
        </div>

        {showAmountDue && (
          <>
            <div
              aria-hidden
              className="ml-[7.5px] border-l border-muted-foreground/40 border-dashed h-4"
            />

            <div className="flex gap-2.5 items-center">
              <CircleDashedIcon aria-hidden className="text-primary-text shrink-0 size-4" />
              <span className="text-sm font-medium whitespace-nowrap">{t`Send now`}</span>

              <FittedText steps={CHECKOUT_FIT_STEPS.amount} className="flex-1">
                <div
                  className="text-2xl tracking-tight font-bold text-right whitespace-nowrap"
                  data-testid={CHECKOUT_AMOUNT_TESTID}
                >
                  <PaymentAmount unitClassName="text-sm text-muted-foreground font-medium" />
                </div>
              </FittedText>
            </div>
          </>
        )}
      </div>
    )
  }
}
