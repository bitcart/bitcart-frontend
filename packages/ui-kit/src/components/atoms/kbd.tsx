//* Originally ported from: https://coss.com/ui

import { cn } from "@bitcart/unocss-kit/utils"

export type KbdProps = React.ComponentProps<"kbd"> & {}

export const Kbd: React.FC<KbdProps> = ({ className, ...props }) => {
  return (
    <kbd
      className={cn(
        `
          text-xs text-muted-foreground font-medium font-sans px-1 rounded-sm bg-muted inline-flex
          gap-1 h-5 min-w-5 pointer-events-none select-none items-center justify-center
          [&_svg:not-[class*='size-']]:size-3
        `,

        className,
      )}
      data-slot="kbd"
      {...props}
    />
  )
}

export type KbdGroupProps = React.ComponentProps<"kbd"> & {}

export const KbdGroup: React.FC<KbdGroupProps> = ({ className, ...props }) => {
  return (
    <kbd
      className={cn("inline-flex gap-1 items-center", className)}
      data-slot="kbd-group"
      {...props}
    />
  )
}
