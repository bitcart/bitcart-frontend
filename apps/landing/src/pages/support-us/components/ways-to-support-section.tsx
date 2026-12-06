import { cn } from "@bitcart/unocss-kit/utils"
import { Trans } from "@lingui/react/macro"

export type WaysToSupportSectionProps = {
  data: {
    title: string
    description: string
    examples: string[]
  }[]
}

export const WaysToSupportSection: React.FC<WaysToSupportSectionProps> = ({ data }) => {
  return (
    <section aria-labelledby="ways-to-support-heading" className="py-12 bg-background sm:py-20">
      <div className="mx-auto px-4 max-w-7xl lg:px-8 md:px-6">
        <div className="mb-12 text-center sm:mb-16">
          <h2 id="ways-to-support-heading" className="text-3xl font-bold mb-4 sm:text-4xl">
            <Trans>Ways to Support</Trans>
          </h2>

          <p className="text-base text-muted-foreground mx-auto max-w-2xl sm:text-lg">
            <Trans>
              There are multiple ways your company can support Bitcart development and growth.
            </Trans>
          </p>
        </div>

        <div className="gap-6 grid grid-cols-1 sm:gap-8 md:grid-cols-2">
          {data.map((type, index) => (
            <div
              key={index}
              className={cn(`
                p-6 border rounded-lg bg-card elevation-3 transition-shadow duration-200
                sm:p-8
                dark:bg-secondary
              `)}
            >
              <h3 className="text-lg font-bold mb-3 sm:text-xl sm:mb-4">{type.title}</h3>

              <p className="text-sm text-muted-foreground mb-4 sm:text-base sm:mb-6">
                {type.description}
              </p>

              <div className="space-y-2">
                <h4 className="text-sm font-semibold mb-2 sm:text-base sm:mb-3">
                  <Trans>Examples:</Trans>
                </h4>

                <ul className="space-y-2">
                  {type.examples.map((example, exampleIndex) => (
                    <li
                      key={exampleIndex}
                      className="text-sm text-muted-foreground flex items-center sm:text-base"
                    >
                      <div className="mr-3 rounded-full bg-primary shrink-0 size-2" />

                      {example}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
