import type { HttpHref } from "@bitcart/core/navigation"
import { Badge, LinkButton } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Trans } from "@lingui/react/macro"

export type SupportersSectionProps = {
  data: {
    name: string
    logo: string
    description: string
    website: string
    contribution: string
  }[]
}

export const SupportersSection: React.FC<SupportersSectionProps> = ({ data }) => {
  return (
    <section aria-labelledby="supporters-heading" className="py-12 bg-background sm:py-20">
      <div className="mx-auto px-4 max-w-7xl lg:px-8 md:px-6">
        <div className="mb-12 text-center sm:mb-16">
          <h2 id="supporters-heading" className="text-3xl font-bold mb-4 sm:text-4xl">
            <Trans>Companies Supporting Bitcart</Trans>
          </h2>

          <p className="text-base text-muted-foreground mx-auto max-w-2xl sm:text-lg">
            <Trans>
              These companies have supported Bitcart development and receive priority support. If
              you want to support Bitcart as a company, please{" "}
              <LinkButton href="mailto:company@bitcart.ai" variant="link" size="inline">
                email us
              </LinkButton>
              .
            </Trans>
          </p>
        </div>

        <div className="gap-8 grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2">
          {data.map((company, index) => (
            <div
              key={index}
              className={cn(`
                p-6 border rounded-lg bg-card flex flex-col h-full elevation-3 transition-shadow
                duration-200
                sm:p-8
                dark:bg-secondary
              `)}
            >
              <div className="text-center flex grow flex-col space-y-4 sm:space-y-6">
                <div
                  className={cn(`
                    mx-auto p-2 border rounded-md bg-white flex h-16 w-32 items-center
                    justify-center
                  `)}
                >
                  <img
                    src={company.logo}
                    alt={`${company.name} logo`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <h3 className="text-lg font-bold sm:text-xl">{company.name}</h3>

                <div className="flex h-12 items-center justify-center">
                  <p className="text-sm text-muted-foreground text-center sm:text-base">
                    {company.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 justify-center">
                  <Badge variant="accent" className="md:text-sm">
                    {company.contribution}
                  </Badge>
                </div>

                <div className="mt-auto pt-4 flex flex-col gap-3 sm:pt-6">
                  <LinkButton
                    href={company.website as HttpHref}
                    size="lg"
                    className="text-center w-full uppercase"
                  >
                    <Trans>Details</Trans>
                  </LinkButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
