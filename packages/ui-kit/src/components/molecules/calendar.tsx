//* Originally ported from: https://ui.shadcn.com

import type { ClassName } from "@bitcart/core/types"
import { cn } from "@bitcart/unocss-kit/utils"
import { DayPicker, getDefaultClassNames, type CustomComponents } from "@daypicker/react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useMemo } from "react"

import { type ButtonProps } from "../atoms/button"
import { buttonVariants } from "../atoms/button-variants"
import { CalendarDayButton } from "../atoms/calendar-day-button"

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: ButtonProps["variant"]
}

export const Calendar: React.FC<CalendarProps> = ({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters: customFormatters,
  components: customComponents,
  ...props
}) => {
  const formatters = useMemo(
    () => ({
      formatMonthDropdown: (date: Date) => date.toLocaleString("default", { month: "short" }),
      ...customFormatters,
    }),
    [customFormatters],
  )

  const rootClassNames = useMemo((): Record<string, ClassName> => {
    const defaultClassNames = getDefaultClassNames()

    return {
      root: cn("w-fit", defaultClassNames.root),
      months: cn("flex flex-col gap-4 relative md:flex-row", defaultClassNames.months),
      month: cn("flex flex-col gap-4 w-full", defaultClassNames.month),

      nav: cn(
        "flex gap-1 w-full items-center inset-x-0 top-0 justify-between absolute",
        defaultClassNames.nav,
      ),

      button_previous: cn(
        buttonVariants({ variant: buttonVariant }),
        "p-0 size-[--cell-size] select-none aria-disabled:opacity-50",
        defaultClassNames.button_previous,
      ),

      button_next: cn(
        buttonVariants({ variant: buttonVariant }),
        "p-0 size-[--cell-size] select-none aria-disabled:opacity-50",
        defaultClassNames.button_next,
      ),

      month_caption: cn(
        "px-[--cell-size] flex h-[--cell-size] w-full items-center justify-center",
        defaultClassNames.month_caption,
      ),

      dropdowns: cn(
        "text-sm font-medium flex gap-1.5 h-[--cell-size] w-full items-center justify-center",
        defaultClassNames.dropdowns,
      ),

      dropdown_root: cn(
        `
          border border-input rounded-md shadow-xs relative
          has-focus:border-ring has-focus:ring-[3px] has-focus:ring-ring/50
        `,

        defaultClassNames.dropdown_root,
      ),

      dropdown: cn("bg-popover opacity-0 inset-0 absolute", defaultClassNames.dropdown),

      caption_label: cn(
        "font-medium select-none",

        captionLayout === "label"
          ? "text-sm"
          : `
            text-sm pl-2 pr-1 rounded-md flex gap-1 h-8 items-center
            [&>svg]:text-muted-foreground [&>svg]:size-3.5
          `,

        defaultClassNames.caption_label,
      ),

      table: "w-full border-collapse",
      weekdays: cn("flex", defaultClassNames.weekdays),

      weekday: cn(
        "text-[0.8rem] text-muted-foreground font-normal rounded-md flex-1 select-none",
        defaultClassNames.weekday,
      ),

      week: cn("mt-2 flex w-full", defaultClassNames.week),
      week_number_header: cn("w-[--cell-size] select-none", defaultClassNames.week_number_header),

      week_number: cn(
        "text-[0.8rem] text-muted-foreground select-none",
        defaultClassNames.week_number,
      ),

      day: cn(
        `
          group/day p-0 text-center size-full aspect-square select-none relative
          [&:last-child[data-selected=true]_button]:rounded-r-md
        `,

        props.showWeekNumber
          ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-md"
          : "[&:first-child[data-selected=true]_button]:rounded-l-md",
        defaultClassNames.day,
      ),

      range_start: cn("rounded-l-md bg-accent", defaultClassNames.range_start),
      range_middle: cn("rounded-none", defaultClassNames.range_middle),
      range_end: cn("rounded-r-md bg-accent", defaultClassNames.range_end),

      today: cn(
        "text-accent-foreground rounded-md bg-accent data-[selected=true]:rounded-none",
        defaultClassNames.today,
      ),

      outside: cn(
        "text-muted-foreground aria-selected:text-muted-foreground",
        defaultClassNames.outside,
      ),

      disabled: cn("text-muted-foreground opacity-50", defaultClassNames.disabled),

      hidden: cn("invisible", defaultClassNames.hidden),
      ...classNames,
    }
  }, [buttonVariant, captionLayout, classNames, props.showWeekNumber])

  const components: Partial<CustomComponents> = useMemo(
    () => ({
      Root: ({ rootRef, ...elementProps }) => {
        return <div data-slot="calendar" ref={rootRef} {...elementProps} />
      },

      Chevron: ({ className: elementClassName, orientation, ...elementProps }) => {
        if (orientation === "left") {
          return <ChevronLeftIcon className={cn("size-4", elementClassName)} {...elementProps} />
        }

        if (orientation === "right") {
          return <ChevronRightIcon className={cn("size-4", elementClassName)} {...elementProps} />
        }

        return <ChevronDownIcon className={cn("size-4", elementClassName)} {...elementProps} />
      },

      DayButton: CalendarDayButton,

      WeekNumber: ({ children, ...elementProps }) => {
        return (
          <td {...elementProps}>
            <div className="text-center flex size-[--cell-size] items-center justify-center">
              {children}
            </div>
          </td>
        )
      },

      ...customComponents,
    }),
    [customComponents],
  )

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        `
          group/calendar p-3 bg-background [--cell-size:calc(var(--spacing)*8)]
          in-data-[slot=card-content]:bg-transparent
          in-data-[slot=popover-content]:bg-transparent
        `,

        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={formatters}
      components={components}
      classNames={rootClassNames}
      {...props}
    />
  )
}
