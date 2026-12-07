import { cn } from "@bitcart/unocss-kit/utils"
import { useId } from "react"

import type { ActionDescriptor } from "#/types"

import { CtaButton } from "../molecules/cta-button"

export type CtaSectionProps = {
  /**
   * Anchor target for the section heading. Falls back to a generated identifier,
   * which makes it unreachable by URL fragment.
   */
  anchorId?: string

  title: string
  description: React.ReactNode

  actions: {
    primary: ActionDescriptor
    secondary?: ActionDescriptor
  }

  footnote?: React.ReactNode
  className?: string
}

export const CtaSection: React.FC<CtaSectionProps> = ({
  anchorId,
  title,
  description,
  actions,
  footnote,
  className,
}) => {
  const fallbackAnchorId = useId()
  const headingId = anchorId ?? fallbackAnchorId

  return (
    <section
      aria-labelledby={headingId}
      className={cn("py-12 from-primary to-primary/80 bg-linear-to-r sm:py-20", className)}
    >
      <div className="mx-auto px-4 text-center max-w-4xl lg:px-8 md:px-6">
        <h2
          id={headingId}
          className="text-3xl text-primary-foreground font-bold mb-4 sm:text-4xl sm:mb-6"
        >
          {title}
        </h2>

        <p className="text-lg text-primary-foreground leading-relaxed mb-6 sm:text-xl sm:mb-8">
          {description}
        </p>

        <div className="flex flex-col gap-4 justify-center sm:flex-row">
          <CtaButton {...actions.primary} isPrimaryAction />
          {actions.secondary && <CtaButton {...actions.secondary} />}
        </div>

        {footnote && (
          <p className="text-xs text-primary-foreground mt-4 sm:text-sm sm:mt-6">{footnote}</p>
        )}
      </div>
    </section>
  )
}
