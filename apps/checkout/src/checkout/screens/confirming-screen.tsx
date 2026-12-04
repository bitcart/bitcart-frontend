import { Spinner } from "@bitcart/ui-kit/components"
import { useLingui } from "@lingui/react/macro"

import {
  CheckoutCard,
  CheckoutFooter,
  ExtensionSlot,
  ReturnToStoreButton,
  StoreBrandRow,
  useAmountFormat,
  useCanOpenExternalLinks,
  useCheckout,
} from ".."

export const CheckoutConfirmingScreen = () => {
  const { t } = useLingui()
  const { confirmations, invoice, store } = useCheckout("confirming")
  const storeName = store.name
  const format = useAmountFormat()
  const canOpenExternalLinks = useCanOpenExternalLinks()

  return (
    <CheckoutCard>
      <StoreBrandRow className="px-5 py-4 border-b border-border" />
      <ExtensionSlot name="checkout:header-extra" className="px-5 pt-5" />

      <div className="px-8 py-12 text-center flex flex-col gap-3 items-center">
        <Spinner className="text-pending size-12" />
        <p className="text-xl font-semibold mt-3">{t`Payment received`}</p>

        <p className="text-sm text-muted-foreground">
          {t`The payment is on its way. This page updates by itself once it's confirmed.`}
        </p>

        {confirmations && confirmations.required > 0 && (
          <p className="text-sm font-medium tabular-nums">
            {t`Waiting for confirmations: ${confirmations.received} of ${confirmations.required}`}
          </p>
        )}

        <p className="text-sm text-muted-foreground mt-2">
          {t`Paid to ${storeName}`}
          {!invoice.isAnyAmount && ` · ${format.fiat(invoice.effectivePrice)}`}
        </p>

        {invoice.redirectUrl && canOpenExternalLinks && (
          <ReturnToStoreButton url={invoice.redirectUrl} className="mt-3" />
        )}
      </div>

      <CheckoutFooter />
    </CheckoutCard>
  )
}
