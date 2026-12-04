import { BitcartWordmarkIcon } from "@bitcart/ui-kit/icons"

import { CheckoutCloseButton } from "#/checkout"

export const CheckoutHeader = () => {
  return (
    <div className="py-4 flex items-center justify-center relative">
      <BitcartWordmarkIcon className="h-8" />
      <CheckoutCloseButton className="end-3 absolute" />
    </div>
  )
}
