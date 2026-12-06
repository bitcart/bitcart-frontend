import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { TriangleAlertIcon } from "lucide-react"

import { useCheckoutCountdown } from "../hooks"

//* The `status` region stays mounted while empty, so screen readers announce the notice on arrival.
export const ExpiringSoonNotice = ({ className }: { className?: string }) => {
  const { t } = useLingui()
  const { isExpiringSoon, isExpired } = useCheckoutCountdown()

  return (
    <div role="status">
      {isExpiringSoon && !isExpired && (
        <p
          className={cn(
            "text-xs text-destructive font-medium bg-destructive/10 flex gap-2 items-center",
            className,
          )}
        >
          <TriangleAlertIcon aria-hidden className="shrink-0 size-3.5" />
          {t`This invoice is about to expire. Complete your payment soon.`}
        </p>
      )}
    </div>
  )
}
