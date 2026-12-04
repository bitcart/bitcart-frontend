import { Button } from "@bitcart/ui-kit/components"
import { useLingui } from "@lingui/react/macro"

import {
  CHECKOUT_METHOD_SELECTOR_TESTID,
  CheckoutCard,
  CheckoutFooter,
  ExtensionSlot,
  StoreBrandRow,
  useCheckout,
} from ".."

export const CheckoutMethodSelectScreen = () => {
  const { t } = useLingui()
  const { methods, selectMethod, cancelChange } = useCheckout("select")

  return (
    <CheckoutCard>
      <StoreBrandRow className="px-5 py-4 border-b border-border" />
      <ExtensionSlot name="checkout:header-extra" className="px-5 pt-5" />

      <div className="p-5 flex flex-col gap-4">
        <p className="text-base font-semibold">{t`Choose a payment method`}</p>

        <div className="gap-2 grid grid-cols-2" data-testid={CHECKOUT_METHOD_SELECTOR_TESTID}>
          {methods.map((method) => (
            <Button key={method.id} variant="outline" onClick={() => selectMethod(method.id)}>
              {method.name}
            </Button>
          ))}
        </div>

        {cancelChange && (
          <Button variant="ghost" onClick={cancelChange}>
            {t`Cancel`}
          </Button>
        )}
      </div>

      <CheckoutFooter />
    </CheckoutCard>
  )
}
