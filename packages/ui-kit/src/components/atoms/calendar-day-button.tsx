//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"
import { getDefaultClassNames, type DayButton } from "@daypicker/react"
import { useEffect, useRef } from "react"

import { Button } from "./button"

export type CalendarDayButtonProps = React.ComponentProps<typeof DayButton> & {}

export const CalendarDayButton = ({
  className,
  day,
  modifiers,
  ...props
}: CalendarDayButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null)
  const defaultClassNames = getDefaultClassNames()

  useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        `
          leading-none font-normal flex flex-col gap-1 size-auto min-w-[--cell-size] w-full
          aspect-square
          [&>span]:text-xs [&>span]:opacity-70
          data-[range-end=true]:text-primary-foreground data-[range-end=true]:rounded-md
          data-[range-end=true]:rounded-r-md data-[range-end=true]:bg-primary
          data-[range-middle=true]:text-accent-foreground data-[range-middle=true]:rounded-none
          data-[range-middle=true]:bg-accent
          data-[range-start=true]:text-primary-foreground data-[range-start=true]:rounded-md
          data-[range-start=true]:rounded-l-md data-[range-start=true]:bg-primary
          data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:bg-primary
          group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px]
          group-data-[focused=true]/day:ring-ring/50 group-data-[focused=true]/day:relative
          group-data-[focused=true]/day:z-10
          data-[range-end=true]:hover:text-primary-foreground
          data-[range-end=true]:hover:bg-primary/80
          data-[range-middle=true]:hover:text-accent-foreground
          data-[range-middle=true]:hover:bg-accent/80
          data-[range-start=true]:hover:text-primary-foreground
          data-[range-start=true]:hover:bg-primary/80
          data-[selected-single=true]:hover:text-primary-foreground
          data-[selected-single=true]:hover:bg-primary/80
        `,
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  )
}
