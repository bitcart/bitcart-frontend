import { CHECKOUT_PAYMENT_QR_TESTID } from "@bitcart/qa"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { QRCodeSVG } from "qrcode.react"

import { useCheckout } from "../hooks"

export const PaymentQr = ({ className }: { className?: string }) => {
  const { t } = useLingui()
  const { payment, environment } = useCheckout("payment")

  return (
    <div
      role="img"
      aria-label={t`Payment QR code`}
      data-testid={CHECKOUT_PAYMENT_QR_TESTID}

      //! The QR quiet zone must stay white in both themes: scanners need the contrast.
      className={cn(
        "p-4 border border-border rounded-2xl bg-white shadow-sm",
        environment.terminal ? "w-full" : "w-fit",
        className,
      )}
    >
      <QRCodeSVG
        value={payment.qrValue}
        level="M"
        aria-hidden
        className={cn(environment.terminal ? "h-auto w-full" : "size-[150px] sm:size-[200px]")}
      />
    </div>
  )
}
