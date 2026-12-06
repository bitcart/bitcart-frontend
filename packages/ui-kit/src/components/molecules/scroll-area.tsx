//* Originally ported from: https://coss.com/ui

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { cn } from "@bitcart/unocss-kit/utils"

export type ScrollBarProps = ScrollAreaPrimitive.Scrollbar.Props & {}

export const ScrollBar: React.FC<ScrollBarProps> = ({
  className,
  orientation = "vertical",
  ...props
}) => {
  return (
    <ScrollAreaPrimitive.Scrollbar
      className={cn(
        `
          m-1 opacity-0 flex transition-opacity delay-300
          data-hovering:opacity-100 data-hovering:duration-100 data-hovering:delay-0
          data-scrolling:opacity-100 data-scrolling:duration-100 data-scrolling:delay-0
          data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:h-1.5
          data-[orientation=vertical]:w-1.5
        `,

        className,
      )}
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        className="rounded-full bg-foreground/20 flex-1 relative"
        data-slot="scroll-area-thumb"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export type ScrollAreaProps = ScrollAreaPrimitive.Root.Props & {
  scrollFade?: boolean
  scrollbarGutter?: boolean
}

export const ScrollArea: React.FC<ScrollAreaProps> = ({
  className,
  children,
  scrollFade = false,
  scrollbarGutter = false,
  ...props
}) => {
  return (
    <ScrollAreaPrimitive.Root className={cn("size-full min-h-0", className)} {...props}>
      {/* `h-full` can't resolve against a max-height, so the viewport takes the root's own. */}
      <ScrollAreaPrimitive.Viewport
        className={cn(
          `
            outline-none rounded-[inherit] h-full max-h-[inherit] transition-shadow
            data-has-overflow-x:overscroll-x-contain
            data-has-overflow-y:overscroll-y-contain
            focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
            focus-visible:ring-offset-background
          `,

          {
            [`
              [--fade-size:1.5rem]
              mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))]
              mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))]
              mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))]
              mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))]
            `]: scrollFade,
          },

          { "data-has-overflow-x:pb-2.5 data-has-overflow-y:pe-2.5": scrollbarGutter },
        )}
        data-slot="scroll-area-viewport"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>

      <ScrollBar orientation="vertical" />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  )
}
