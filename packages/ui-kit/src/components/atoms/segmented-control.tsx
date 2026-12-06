//* Originally ported from: https://coss.com/ui

import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { ClassName } from "@bitcart/core/types"
import { cn } from "@bitcart/unocss-kit/utils"
import { createContext, useContext, useLayoutEffect, useRef, useState } from "react"

export type SegmentedControlSize = "default" | "lg" | "sm"

const ITEM_SIZE_CLASS_NAMES: Record<SegmentedControlSize, ClassName> = {
  default: "px-[calc(var(--spacing)*2.5-1px)] h-8.5 sm:h-7.5",
  lg: "px-[calc(var(--spacing)*3-1px)] h-9.5 sm:h-8.5",
  sm: "px-[calc(var(--spacing)*2-1px)] h-7.5 sm:h-6.5",
}

const ACTIVE_ITEM_SELECTOR =
  ':scope > [data-checked], :scope > [aria-current="page"], :scope > [data-pressed]'

const OBSERVED_ATTRIBUTES = ["data-checked", "aria-current", "data-pressed"]

const MAX_LAYOUT_ROUNDING_ERROR = 2

const SegmentedControlContext = createContext<SegmentedControlSize>("default")

type ActiveItemRect = {
  height: number
  left: number
  top: number
  width: number
}

const isSameRect = (a: ActiveItemRect | null, b: ActiveItemRect | null): boolean =>
  a?.left === b?.left && a?.top === b?.top && a?.width === b?.width && a?.height === b?.height

//* Fractional CSS sizes keep the indicator from drifting by a subpixel, unless a transform has
//* scaled the element and its offset size is the reliable one.
const getCssSize = (element: HTMLElement): { height: number; width: number } => {
  const style = getComputedStyle(element)
  const width = Number.parseFloat(style.width) || 0
  const height = Number.parseFloat(style.height) || 0

  if (Math.round(width) !== element.offsetWidth || Math.round(height) !== element.offsetHeight) {
    return { height: element.offsetHeight, width: element.offsetWidth }
  } else return { height, width }
}

const measureItem = (item: HTMLElement, root: HTMLElement): ActiveItemRect => {
  const { width, height } = getCssSize(item)
  const rootSize = getCssSize(root)
  const itemRect = item.getBoundingClientRect()
  const rootRect = root.getBoundingClientRect()
  const scaleX = rootSize.width > 0 ? rootRect.width / rootSize.width : 1
  const scaleY = rootSize.height > 0 ? rootRect.height / rootSize.height : 1
  const left = (itemRect.left - rootRect.left) / scaleX - root.clientLeft + root.scrollLeft
  const top = (itemRect.top - rootRect.top) / scaleY - root.clientTop + root.scrollTop

  const isUndistorted =
    Math.abs(left - item.offsetLeft) <= MAX_LAYOUT_ROUNDING_ERROR &&
    Math.abs(top - item.offsetTop) <= MAX_LAYOUT_ROUNDING_ERROR

  return {
    height,
    left: isUndistorted ? left : item.offsetLeft,
    top: isUndistorted ? top : item.offsetTop,
    width,
  }
}

const SegmentedControlIndicator: React.FC = () => {
  const ref = useRef<HTMLSpanElement>(null)
  const [rect, setRect] = useState<ActiveItemRect | null>(null)

  useLayoutEffect(() => {
    const root = ref.current?.parentElement

    if (!root) return void 0

    const update = () => {
      const item = root.querySelector<HTMLElement>(ACTIVE_ITEM_SELECTOR)
      const next = item ? measureItem(item, root) : null

      setRect((previous) => (isSameRect(previous, next) ? previous : next))
    }

    const resizeObserver = new ResizeObserver(update)

    const mutationObserver = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeItems()

      update()
    })

    const observeItems = () => {
      resizeObserver.disconnect()
      resizeObserver.observe(root)

      for (const child of root.children) {
        resizeObserver.observe(child)
        mutationObserver.observe(child, { attributeFilter: OBSERVED_ATTRIBUTES, attributes: true })
      }
    }

    update()
    mutationObserver.observe(root, { childList: true })
    observeItems()

    return () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden
      hidden={!rect}
      data-slot="segmented-control-indicator"
      className={cn(`
        rounded-md bg-background h-[var(--active-item-height)] w-[var(--active-item-width)]
        pointer-events-none shadow-sm/5 translate-x-[var(--active-item-left)]
        translate-y-[var(--active-item-top)] transition-[width,height,translate] duration-200
        ease-in-out left-0 top-0 absolute -z-1
        dark:bg-input
        motion-reduce:transition-none
      `)}
      style={
        {
          "--active-item-height": `${rect?.height ?? 0}px`,
          "--active-item-left": `${rect?.left ?? 0}px`,
          "--active-item-top": `${rect?.top ?? 0}px`,
          "--active-item-width": `${rect?.width ?? 0}px`,
        } as React.CSSProperties
      }
    />
  )
}

export type SegmentedControlProps = useRender.ComponentProps<"div"> & {
  size?: SegmentedControlSize
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  className,
  children,
  render,
  size = "default",
  ...props
}) => {
  const defaultProps = {
    children: (
      <>
        {children}
        <SegmentedControlIndicator />
      </>
    ),

    className: cn(
      "p-0.5 rounded-lg bg-muted flex gap-0.5 w-fit items-center relative z-0",
      className,
    ),

    "data-size": size,
    "data-slot": "segmented-control",
  }

  const element = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  })

  return <SegmentedControlContext value={size}>{element}</SegmentedControlContext>
}

export type SegmentedControlItemProps = useRender.ComponentProps<"button"> & {
  size?: SegmentedControlSize
}

export const SegmentedControlItem: React.FC<SegmentedControlItemProps> = ({
  className,
  render,
  size,
  ...props
}) => {
  const contextSize = useContext(SegmentedControlContext)
  const resolvedSize = size ?? contextSize

  const defaultProps = {
    className: cn(
      `
        text-base text-muted-foreground font-medium outline-2 outline-transparent border
        border-transparent rounded-md inline-flex shrink-0 gap-1.5 cursor-pointer select-none
        whitespace-nowrap transition-[color,outline-color] items-center justify-center relative
        sm:text-sm
        aria-[current=page]:text-foreground aria-[current=page]:bg-background
        aria-[current=page]:shadow-sm/5
        data-checked:text-foreground data-checked:bg-background data-checked:shadow-sm/5
        data-pressed:text-foreground data-pressed:bg-background data-pressed:shadow-sm/5
        hover:text-foreground hover:bg-transparent
        focus-visible:outline-ring
        [&_svg:not([class*='opacity-'])]:opacity-80
        data-disabled:opacity-64 data-disabled:pointer-events-none
        disabled:opacity-64 disabled:pointer-events-none
        [&_svg]:shrink-0 [&_svg]:pointer-events-none [&_svg]:-mx-0.5
        [&_svg:not([class*='size-'])]:size-4.5
        [:has(>[data-slot=segmented-control-indicator]:not([hidden]))>&]:bg-transparent!
        [:has(>[data-slot=segmented-control-indicator]:not([hidden]))>&]:shadow-none!
        dark:aria-[current=page]:bg-input
        dark:data-checked:bg-input
        dark:data-pressed:bg-input
        sm:[&_svg:not([class*='size-'])]:size-4
      `,

      ITEM_SIZE_CLASS_NAMES[resolvedSize],
      className,
    ),

    "data-size": resolvedSize,
    "data-slot": "segmented-control-item",
    ...(render ? {} : { type: "button" as const }),
  }

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  })
}
