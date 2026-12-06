import { CHECKOUT_WALLET_SENT_TESTID } from "@bitcart/qa"
import { Spinner } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"

import { useCheckout } from "../hooks"
import { ExternalLink } from "./external-link"

export const WalletSentNotice = ({ hash, className }: { hash: string; className?: string }) => {
  const { t } = useLingui()
  const { payment } = useCheckout("payment")
  const transactionUrl = payment.getTransactionUrl(hash)

  return (
    <div
      role="status"
      data-testid={CHECKOUT_WALLET_SENT_TESTID}
      className={cn(
        "text-sm p-3 border border-border rounded-xl flex gap-3 items-start",
        className,
      )}
    >
      <Spinner aria-hidden className="text-muted-foreground mt-0.5 shrink-0 size-4" />

      <div className="flex flex-col gap-0.5 min-w-0">
        <p className="font-medium">{t`Payment sent`}</p>
        <p className="text-muted-foreground">{t`Waiting for the network to pick it up…`}</p>

        {transactionUrl ? (
          <ExternalLink
            href={transactionUrl}
            className="text-primary-text font-medium underline-offset-4 hover:underline"
          >
            {t`View transaction`}
          </ExternalLink>
        ) : (
          <p className="text-xs text-muted-foreground font-mono break-all">{hash}</p>
        )}
      </div>
    </div>
  )
}
