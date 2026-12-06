import { cn } from "@bitcart/unocss-kit/utils"
import { Trans } from "@lingui/react/macro"

export type BenefitsSectionProps = {
  data: {
    icon: React.ReactNode
    title: string
    description: string
  }[]
}

export const BenefitsSection: React.FC<BenefitsSectionProps> = ({ data }) => {
  return (
    <section
      aria-labelledby="benefits-heading"
      className="py-12 bg-secondary sm:py-20 dark:border-y dark:bg-background"
    >
      <div className="mx-auto px-4 max-w-7xl lg:px-8 md:px-6">
        <div className="mb-12 text-center sm:mb-16">
          <h2 id="benefits-heading" className="text-3xl font-bold mb-4 sm:text-4xl">
            <Trans>Why Support Bitcart?</Trans>
          </h2>

          <p className="text-base text-muted-foreground mx-auto max-w-2xl sm:text-lg">
            <Trans>
              Supporting Bitcart provides tangible benefits for your company while contributing to
              the open-source ecosystem.
            </Trans>
          </p>
        </div>

        <div className="gap-6 grid grid-cols-1 sm:gap-8 lg:grid-cols-4 md:grid-cols-2">
          {data.map((benefit, index) => (
            <div
              key={index}
              className={cn(`
                p-4 text-center rounded-lg bg-card elevation-3 transition-shadow duration-200
                sm:p-6
              `)}
            >
              <div className="mx-auto mb-3 p-3 rounded-full bg-accent w-fit sm:mb-4 sm:p-4">
                {benefit.icon}
              </div>

              <h3 className="text-base font-semibold mb-2 sm:text-lg sm:mb-3">{benefit.title}</h3>
              <p className="text-sm text-muted-foreground sm:text-base">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
