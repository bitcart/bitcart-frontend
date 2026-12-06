import { LinkButton } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import { ArrowRight, Mail } from "lucide-react"

export const Hero: React.FC = () => {
  const { t } = useLingui()

  return (
    <section
      aria-labelledby="support-hero-heading"
      className={cn(`
        py-12 from-accent/50 to-accent via-card bg-linear-to-br
        md:mt--16 md:pt-36
        sm:py-20
        dark:from-background dark:to-card dark:via-background
      `)}
    >
      <div className="mx-auto px-4 text-center max-w-7xl lg:px-8 md:px-6">
        <h1
          id="support-hero-heading"
          className="text-3xl font-bold mb-4 md:text-6xl sm:text-4xl sm:mb-6"
        >
          <Trans>
            Support <span className="text-primary-text">Bitcart</span> as a Company
          </Trans>
        </h1>

        <p
          className={cn(`
            text-lg text-muted-foreground leading-relaxed mx-auto mb-6 max-w-3xl
            sm:text-xl sm:mb-8
          `)}
        >
          <Trans>
            Join leading companies in supporting the future of decentralized cryptocurrency
            payments. Help us build better open-source financial infrastructure.
          </Trans>
        </p>

        <div className="flex flex-col gap-4 justify-center sm:flex-row">
          <LinkButton
            href="mailto:company@bitcart.ai"
            expandOnHover
            size="xl"
            className="group w-full elevation-3 sm:w-auto"
          >
            <Mail />
            <span>{t`Contact Us`}</span>
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </LinkButton>

          <LinkButton
            href="https://docs.bitcart.ai/support-and-community/support#paid-support"
            expandOnHover
            size="xl"
            variant="outline"
            className="group text-primary-text border-primary bg-background w-full sm:w-auto"
          >
            <span>{t`Learn More`}</span>
            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
