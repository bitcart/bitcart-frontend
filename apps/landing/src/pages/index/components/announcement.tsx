import type { HttpHref } from "@bitcart/core/navigation"
import { LinkButton } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import { ExternalLink } from "lucide-react"

export type AnnouncementProps = {
  className?: string
}

export const Announcement: React.FC<AnnouncementProps> = ({ className }) => {
  const { t } = useLingui()

  return (
    <div className={className}>
      <div
        className={cn(`
          text-primary-foreground mb-4 px-4 py-2 rounded-full inline-flex gap-3 cursor-default
          elevation-3 transform transition-transform duration-200 items-center from-primary/80
          to-primary bg-linear-to-r
          md:px-6
          hover:scale-105
        `)}
      >
        <div className="flex gap-2 items-center">
          <span className="text-base md:text-xl">🎉</span>

          <span className="text-sm font-bold md:text-base">{t`ETH Payments Plugin Released!`}</span>

          {/* oxlint-disable better-unocss/no-restricted-classes -- text on a `primary-foreground` fill */}
          <span
            className={cn(`
              text-xs text-primary font-bold px-1.5 py-0.5 rounded-full bg-primary-foreground
              md:px-2
              motion-safe:animate-pulse
            `)}
          >
            {t`NEW`}
          </span>
          {/* oxlint-enable better-unocss/no-restricted-classes */}
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-muted-foreground leading-relaxed mb-3 md:text-base md:mb-4">
          <Trans>
            <span>Accept payments in </span>
            <strong className="text-primary-text">ETH, TRX, BNB, MATIC</strong>
            <span> and stablecoins like </span>
            <strong className="text-primary-text">USDT, USDC</strong>
            <span> - without address prompt, non-custodially and saving on fees!</span>
          </Trans>
        </p>

        <div className="flex flex-col gap-2 items-center justify-center md:flex-row md:gap-3">
          <span className="text-xs text-primary-text font-medium md:text-sm">
            {t`Available in Admin Panel → Plugins`}
          </span>

          <div className="flex gap-2.5">
            {[
              {
                label: t`User Guide`,
                href: "https://docs.bitcart.ai/guides/eth-payments-plugin" as HttpHref,
              },
              {
                label: t`Announcement`,
                href: "https://t.me/bitcart/63625" as HttpHref,
              },
            ].map(({ label, href }) => (
              <LinkButton
                key={href}
                href={href}
                expandOnHover
                size="sm"
                className="font-semibold transform duration-200"
              >
                <ExternalLink />
                <span>{label}</span>
              </LinkButton>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
