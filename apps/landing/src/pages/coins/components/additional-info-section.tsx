import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { Coins } from "lucide-react"

export const AdditionalInfoSection: React.FC = () => {
  const { t } = useLingui()

  return (
    <section
      aria-label={t`Additional information`}
      className="py-8 border-b border-border sm:py-12 dark:border-background"
    >
      <div className="mx-auto px-4 text-center max-w-4xl lg:px-8 md:px-6">
        <div className="p-6 rounded-lg from-accent/40 to-accent/70 bg-linear-to-r sm:p-8">
          <div className="mb-4 flex items-center justify-center">
            <div className="p-3 rounded-full bg-accent">
              <Coins className="text-accent-foreground size-6" />
            </div>
          </div>

          <h2 className="text-lg font-bold mb-3 sm:text-xl">
            {t`Support for Any Compatible Token`}
          </h2>

          <p className="text-sm text-muted-foreground leading-relaxed mb-4 sm:text-base">
            {t`The tokens shown above are just examples. Bitcart supports any token that follows standard interfaces:`}
          </p>

          <div
            className={cn(`
              text-xs mx-auto flex flex-wrap gap-2 max-w-5xl justify-center
              sm:text-sm sm:gap-3
            `)}
          >
            {[
              "ERC-20 (Ethereum)",
              "BEP-20 (BSC)",
              "TRC-20 (Tron)",
              "ERC-20 (POL)",
              "CashToken (BCH)",
              `+ ${t`More`}`,
            ].map((content) => (
              <span
                key={content}
                className={cn(`
                  text-muted-foreground font-medium px-3 py-1 border border-muted rounded-full
                  bg-background
                `)}
              >
                {content}
              </span>
            ))}
          </div>

          <p className="text-xs text-muted-foreground mt-4 sm:text-sm">
            {t`Simply enter any compatible token's contract address to accept payments in that token.`}
          </p>
        </div>
      </div>
    </section>
  )
}
