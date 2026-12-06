import { cn } from "@bitcart/unocss-kit/utils"

import type { ActionDescriptor } from "@/types"

import { Button } from "../atoms/button"
import { LinkButton } from "../atoms/link-button"

export type CtaButtonProps = ActionDescriptor & {
  isPrimaryAction?: boolean
  className?: string
}

/**
 * An {@link ActionDescriptor} rendered as a call-to-action button. Styled for a surface filled
 * with `primary`, which is why the leading action takes the inverted variant.
 */
export const CtaButton: React.FC<CtaButtonProps> = ({
  label,
  icons,
  isPrimaryAction = false,
  className,
  ...props
}) => {
  const commonProps = {
    expandOnHover: true,
    size: "xl",
    variant: isPrimaryAction ? "white" : "default",
    className: cn(
      `
        group
        focus-visible:outline-primary-foreground focus-visible:border-primary-foreground
        focus-visible:ring-primary-foreground/90 focus-visible:ring-offset-2
        focus-visible:ring-offset-primary
      `,

      {
        "elevation-3": isPrimaryAction,

        [`
          text-primary-foreground border-2 border-primary-foreground bg-transparent
          focus:bg-primary-foreground/15
          hover:bg-primary-foreground/15
        `]: !isPrimaryAction,
      },

      className,
    ),

    children: (
      <>
        {icons?.left && <icons.left />}
        <span>{label}</span>
        {icons?.right && <icons.right className="transition-transform group-hover:translate-x-1" />}
      </>
    ),
  } as const

  if ("href" in props) {
    return <LinkButton {...commonProps} href={props.href} />
  } else {
    return <Button {...commonProps} onClick={props.callback} />
  }
}
