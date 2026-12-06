import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { useLayoutEffect, useRef } from "react"

import { getCopyOutcome, type CheckoutCopy, type CheckoutCopyTarget } from "../copy-status"
import { CopyAnnouncement, CopyStatusIcon } from "./copy-feedback"

const MARKED_START = 8
const MARKED_END = 8

export const MarkedValue = ({ value, isMarked }: { value: string; isMarked: boolean }) => {
  const startLength = Math.max(0, Math.min(MARKED_START, value.length - MARKED_END))
  const marked = cn({ "text-foreground font-semibold": isMarked })

  return (
    <>
      <span className={marked}>{value.slice(0, startLength)}</span>

      <span className={cn({ "text-muted-foreground": isMarked })}>
        {value.slice(startLength, -MARKED_END)}
      </span>

      <span className={marked}>{value.slice(-MARKED_END)}</span>
    </>
  )
}

//! `text-wrap: balance` shortens the lines but not the box, so the box is shrunk to its widest
//! line; otherwise the copy icon beside it would float away from the text.
const useShrinkToLines = <T extends HTMLElement>(text: string) => {
  const ref = useRef<T>(null)

  useLayoutEffect(() => {
    const element = ref.current
    const container = element?.closest<HTMLElement>("[data-shrink-root]")

    if (!element || !container) return void 0

    const fit = () => {
      element.style.width = ""

      const range = document.createRange()

      range.selectNodeContents(element)

      const rects = [...range.getClientRects()]

      if (rects.length > 0) {
        const left = Math.min(...rects.map((rect) => rect.left))
        const right = Math.max(...rects.map((rect) => rect.right))

        element.style.width = `${Math.ceil(right - left)}px`
      }
    }

    const observer = new ResizeObserver(fit)

    observer.observe(container)
    void document.fonts.ready.then(fit)

    return () => observer.disconnect()
  }, [text])

  return ref
}

export type CopyableValueProps = {
  target: CheckoutCopyTarget
  label: string
  value: string
  copy: CheckoutCopy
  display?: string
  isMarked?: boolean
  isStartAlignedFromSm?: boolean
  testId?: string
  children?: React.ReactNode
}

export const CopyableValue = ({
  target,
  label,
  value,
  copy,
  display = value,
  isMarked = false,
  isStartAlignedFromSm = false,
  testId,
  children,
}: CopyableValueProps) => {
  const { t } = useLingui()
  const shrinkRef = useShrinkToLines<HTMLSpanElement>(display)
  const outcome = getCopyOutcome(copy, target)

  return (
    <>
      <div
        data-shrink-root
        className={cn("flex gap-1 w-full items-center justify-center", {
          "sm:justify-start": isStartAlignedFromSm,
        })}
      >
        <button
          type="button"
          onClick={() => copy.copy(target, value)}
          className={cn(
            "px-2 py-1 rounded-md flex gap-2 min-w-0 cursor-pointer items-center hover:bg-muted/50",

            //* Spans the column with its padding outside it: text on the left edge, icon on the right.
            { "sm:w-[calc(100%+1rem)] sm:justify-between sm:-mx-2": isStartAlignedFromSm },
          )}
        >
          <span className="sr-only">{t`Copy ${label}`}</span>{" "}
          <span
            ref={shrinkRef}
            data-testid={testId}
            className={cn("text-sm font-mono text-center min-w-0 break-all text-balance", {
              "sm:text-left": isStartAlignedFromSm,
            })}
          >
            <MarkedValue value={display} isMarked={isMarked} />
          </span>
          <CopyStatusIcon outcome={outcome} />
        </button>

        {children}
      </div>

      <CopyAnnouncement outcome={outcome} label={label} />
    </>
  )
}
