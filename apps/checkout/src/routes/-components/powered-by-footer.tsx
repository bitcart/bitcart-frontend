import { bitcartManage } from "@bitcart/client-sdk/endpoints"
import { BitcartWordmarkIcon } from "@bitcart/ui-kit/icons"
import { useLingui } from "@lingui/react/macro"

import { ExternalLink } from "#/checkout"

export const PoweredByFooter = () => {
  const { t } = useLingui()
  const { data: policies } = bitcartManage.usePolicies()

  if (!policies?.allow_powered_by_bitcart) {
    return null
  } else
    return (
      <div className="py-4 flex gap-2 items-center justify-center">
        <span className="text-sm text-muted-foreground">{t`Powered by`}</span>

        <ExternalLink href="https://bitcart.ai" className="flex gap-1.5 items-center">
          <BitcartWordmarkIcon className="h-5 w-auto" />
        </ExternalLink>
      </div>
    )
}
