import { SearchField } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import { Coins } from "lucide-react"

export type HeroProps = {
  searchTerm: string
  setSearchTerm: (searchTerm: string) => void
}

export const Hero: React.FC<HeroProps> = ({ searchTerm, setSearchTerm }) => {
  const { t } = useLingui()

  return (
    <section
      aria-labelledby="coins-hero-heading"
      className={cn(`
        py-12 from-accent/50 to-accent via-card bg-linear-to-br
        md:mt--16 md:pt-36
        sm:py-20
        dark:from-background dark:to-card dark:via-background
      `)}
    >
      <div className="mx-auto px-4 text-center max-w-7xl lg:px-8 md:px-6">
        <div className="mb-4 flex items-center justify-center sm:mb-6">
          <div className="p-3 rounded-full bg-accent sm:p-4">
            <Coins className="text-accent-foreground size-8 md:size-12 sm:size-10" />
          </div>
        </div>

        <h1
          id="coins-hero-heading"
          className="text-3xl leading-tight font-bold mb-4 md:text-6xl sm:text-5xl sm:mb-6"
        >
          <Trans>
            Supported <br className="sm:hidden" />
            <span className="text-primary-text wrap-break-word">Cryptocurrencies</span>
          </Trans>
        </h1>

        <p
          className={cn(`
            text-base text-muted-foreground leading-relaxed mx-auto mb-6 max-w-3xl
            sm:text-xl sm:mb-8
          `)}
        >
          {t`Accept payments in any of these cryptocurrencies and tokens with zero fees and complete control over your funds. Plus any ERC-20, BEP-20, TRC-20 or CashToken compatible token by contract address.`}
        </p>

        <div className="mx-auto max-w-md relative">
          <SearchField
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={t`Search currencies and tokens...`}
            className="dark:bg-secondary"
          />
        </div>
      </div>
    </section>
  )
}
