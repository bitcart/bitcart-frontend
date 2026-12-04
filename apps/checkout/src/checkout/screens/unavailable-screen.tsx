import { useLingui } from "@lingui/react/macro"
import { CircleSlashIcon } from "lucide-react"

import { CheckoutCard, CheckoutFooter, ExtensionSlot, StoreBrandRow } from ".."

export const CheckoutUnavailableScreen = () => {
  const { t } = useLingui()

  return (
    <CheckoutCard>
      <StoreBrandRow className="px-5 py-4 border-b border-border" />
      <ExtensionSlot name="checkout:header-extra" className="px-5 pt-5" />

      <div className="px-8 py-12 text-center">
        <CircleSlashIcon className="text-muted-foreground mx-auto mb-4 size-12" />
        <p className="text-lg font-semibold">{t`No payment methods are available for this invoice`}</p>

        <p className="text-sm text-muted-foreground mt-1">
          {t`Please contact the store to complete your order.`}
        </p>
      </div>

      <CheckoutFooter />
    </CheckoutCard>
  )
}
