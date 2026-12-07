import type { ClassName } from "@bitcart/core/types"
import { LinkButton } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Link } from "@bitcart/vike-app-sdk/navigation"
import { Trans, useLingui } from "@lingui/react/macro"
import { ArrowRight, Coins, Rocket, Shield, Zap } from "lucide-react"

import { PROJECT_CANONICAL_NAME } from "#/common/constants"

import { Announcement } from "./announcement"

const FEATURE_HIGHLIGHT_CONTAINER_CLASS: ClassName = `
  p-3 border-2 border-primary/50 rounded-lg bg-secondary/60 flex gap-2 max-w-74 items-center
  justify-center
  lg:p-4 lg:w-a
  sm:gap-3 sm:w-74
`

export const Hero: React.FC = () => {
  const { t } = useLingui()

  return (
    <section
      aria-labelledby="hero-heading"
      className={cn(`
        pb-8 flex min-h-screen items-center justify-center relative overflow-hidden from-accent/50
        to-accent via-card bg-linear-to-br
        md:mt--16 md:py-16
        max-md:pt-4
        dark:from-background dark:to-card dark:via-background
      `)}
    >
      <div aria-hidden="true" className="inset-0 absolute overflow-hidden">
        <div
          className={cn(`
            rounded-full h-80 w-80 absolute from-primary/15 to-primary/20 bg-linear-to-r blur-3xl
            -right-40 -top-40
          `)}
        ></div>

        <div
          className={cn(`
            rounded-full h-80 w-80 absolute from-primary/20 to-primary/15 bg-linear-to-r blur-3xl
            -bottom-40 -left-40
          `)}
        ></div>
      </div>

      <div className="mx-auto px-4 text-center max-w-7xl w-full relative lg:px-8 md:px-6">
        <Announcement className="mb-8 md:mb-12" />

        <h1 id="hero-heading" className="text-6xl font-bold mb-4 lg:text-8xl md:text-7xl md:mb-7">
          <span
            className={cn(`
              text-transparent from-foreground to-primary/80 via-accent-foreground bg-linear-to-r
              bg-clip-text
              dark:to-accent-foreground dark:via-primary-text
            `)}
          >
            {PROJECT_CANONICAL_NAME}
          </span>
        </h1>

        <p
          className={cn(`
            text-lg text-muted-foreground leading-relaxed mx-auto mb-3 px-4 max-w-4xl
            lg:text-2xl
            md:text-xl md:mb-4
          `)}
        >
          <Trans>
            Start Accepting Crypto Payments With{" "}
            <span className="text-primary-text font-semibold text-nowrap">0% Fees</span> &{" "}
            <span className="text-primary-text font-semibold text-nowrap">No Third-party</span>
          </Trans>
        </p>

        <div className="mb-6 flex flex-col gap-6 md:mb-12 sm:mb-10 md:gap-8">
          <p className="text-muted-foreground mx-auto px-2 max-w-3xl md:text-lg md:px-4">
            {t`Self-hosted, open-source cryptocurrency payment processor. Secure, private, censorship-resistant and free.`}
          </p>

          <p className="text-muted-foreground mx-auto px-2 max-w-3xl md:text-lg md:px-4">
            <Trans>
              💰 Accept payments in{" "}
              <Link
                href="/coins"
                className={cn(`
                  text-primary-text font-bold px-1 py-0.5 rounded-xs underline decoration-primary/50
                  transition-all duration-200 -mx-1 -my-0.5
                  hover:text-accent-foreground hover:bg-accent hover:decoration-primary
                  hover:shadow-lg
                  dark:hover:text-foreground
                `)}
              >
                50+ cryptocurrencies including Bitcoin, Ethereum, Tron, Monero & any other popular
                coin
              </Link>{" "}
              — No fees, no middleman, YOUR coins!
            </Trans>
          </p>
        </div>

        <div
          className={cn(`
            mb-6 flex flex-row gap-4 items-center justify-center
            md:mb-12
            sm:mb-10
            max-sm:flex-col
          `)}
        >
          <LinkButton
            href="https://admin.bitcart.ai"
            expandOnHover
            size="xl"
            className={cn(`
              group bg-initial elevation-3 from-primary to-primary/80 bg-linear-to-r
              hover:bg-initial hover:from-primary/80 hover:to-primary/100
              max-sm:w-full
            `)}
          >
            <span>{t`Live Demo`}</span>

            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </LinkButton>

          <LinkButton
            href="https://docs.bitcart.ai"
            expandOnHover
            size="xl"
            variant="outline"
            className="group text-primary-text border-primary bg-background max-sm:w-full"
          >
            <span>{t`View User Guide`}</span>

            <ArrowRight className="transition-transform group-hover:translate-x-1" />
          </LinkButton>
        </div>

        {/* Feature highlights */}
        <div
          className={cn(`
            mx-auto gap-4 grid grid-cols-2 max-w-5xl
            md:px-4 md:gap-6
            lg:grid-cols-4 lg:w-a
            sm:w-fit
          `)}
        >
          {[
            { id: 1, Icon: Shield, title: t`Non-custodial` },
            { id: 2, Icon: Zap, title: t`Zero Fees` },
            { id: 3, Icon: Rocket, title: t`Self-hosted` },
          ].map(({ id, Icon, title }) => (
            <div key={id} className={FEATURE_HIGHLIGHT_CONTAINER_CLASS}>
              <Icon className="text-primary-text shrink-0 size-5 md:size-8" />

              <span
                className={cn(`
                  text-xs text-secondary-foreground font-medium
                  md:text-base
                  sm:text-sm
                `)}
              >
                {title}
              </span>
            </div>
          ))}

          <Link
            href="/coins"
            className={cn(
              "group transition-all duration-200 hover:border-primary hover:bg-secondary/80",

              FEATURE_HIGHLIGHT_CONTAINER_CLASS,
            )}
          >
            <Coins
              className={cn(`
                text-primary-text shrink-0 size-5 transition-transform
                md:size-8
                group-hover:scale-110
              `)}
            />

            <span
              className={cn(`
                text-xs text-secondary-foreground font-medium transition-colors
                md:text-base
                sm:text-sm
                group-hover:text-primary-text
              `)}
            >
              {`50+ ${t`Coins`}`}
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
