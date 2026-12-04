import { bitcartCryptos } from "@bitcart/client-sdk/endpoints"
import { useLingui } from "@lingui/react/macro"

export type StatsSectionProps = {}

export const StatsSection: React.FC<StatsSectionProps> = () => {
  const { t } = useLingui()

  const {
    data: { totalCounts },
  } = bitcartCryptos.usePaymentMethodCatalogSuspense()

  return (
    <section aria-label={t`Statistics`} className="py-8 bg-background sm:py-12">
      <div className="mx-auto px-4 max-w-7xl lg:px-8 md:px-6">
        <div className="text-center gap-6 grid grid-cols-1 sm:gap-8 sm:grid-cols-3">
          <div className="space-y-2">
            <div className="text-2xl text-primary-text font-bold sm:text-3xl">
              {totalCounts.blockchains}
            </div>

            <div className="text-sm text-muted-foreground sm:text-base">
              {t`Supported Blockchains`}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-2xl text-primary-text font-bold sm:text-3xl">
              {totalCounts.tokens}+
            </div>

            <div className="text-sm text-muted-foreground sm:text-base">{t`Supported Tokens`}</div>
          </div>

          <div className="space-y-2">
            <div className="text-2xl text-primary-text font-bold sm:text-3xl">0%</div>
            <div className="text-sm text-muted-foreground sm:text-base">{t`Transaction Fees`}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
