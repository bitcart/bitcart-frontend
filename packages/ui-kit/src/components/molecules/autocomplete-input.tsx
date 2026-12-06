//* Originally ported from: https://coss.com/ui

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { cn } from "@bitcart/unocss-kit/utils"
import { ChevronsUpDownIcon, XIcon } from "lucide-react"

import { AutocompleteTrigger } from "../atoms/autocomplete"
import { Input } from "../atoms/input"

type AutocompleteClearProps = AutocompletePrimitive.Clear.Props & {}

const AutocompleteClear: React.FC<AutocompleteClearProps> = ({ className, ...props }) => {
  return (
    <AutocompletePrimitive.Clear
      className={cn(
        `
          outline-none border border-transparent rounded-md opacity-80 inline-flex shrink-0 size-8
          cursor-pointer transition-[color,background-color,box-shadow,opacity] items-center end-0.5
          top-1/2 justify-center absolute -translate-y-1/2
          hover:opacity-100
          [&_svg]:shrink-0 [&_svg]:pointer-events-none
          [&_svg:not-[class*='size-']]:size-4.5
          sm:size-7
          sm:[&_svg:not-[class*='size-']]:size-4
          pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 pointer-coarse:after:absolute
        `,

        className,
      )}
      data-slot="autocomplete-clear"
      {...props}
    >
      <XIcon />
    </AutocompletePrimitive.Clear>
  )
}

export type AutocompleteInputProps = Omit<AutocompletePrimitive.Input.Props, "size"> & {
  showTrigger?: boolean
  showClear?: boolean
  startAddon?: React.ReactNode
  size?: "sm" | "default" | "lg" | number
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: AutocompletePrimitive.Trigger.Props
  clearProps?: AutocompletePrimitive.Clear.Props
}

export const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  className,
  showTrigger = false,
  showClear = false,
  startAddon,
  size,
  triggerProps,
  clearProps,
  ...props
}) => {
  const sizeValue = (size ?? "default") as "sm" | "default" | "lg" | number

  return (
    <AutocompletePrimitive.InputGroup
      className="text-foreground w-full relative has-disabled:opacity-64 not-has-[>*.w-full]:w-fit"
      data-slot="autocomplete-input-group"
    >
      {startAddon && (
        <div
          aria-hidden="true"
          className={cn(`
            ps-[calc(var(--spacing)*3-1px)] opacity-80 flex pointer-events-none items-center
            start-px inset-y-0 absolute z-10
            has-[+[data-size=sm]]:ps-[calc(var(--spacing)*2.5-1px)]
            [&_svg:not-[class*='size-']]:size-4.5
            [&_svg]:-mx-0.5
            sm:[&_svg:not-[class*='size-']]:size-4
          `)}
          data-slot="autocomplete-start-addon"
        >
          {startAddon}
        </div>
      )}

      <AutocompletePrimitive.Input
        className={cn(
          {
            [`
              [&>[data-slot=autocomplete-input]]:data-[size=sm]:ps-[calc(var(--spacing)*7.5-1px)]
              *:data-[slot=autocomplete-input]:ps-[calc(var(--spacing)*8.5-1px)]
              sm:[&>[data-slot=autocomplete-input]]:data-[size=sm]:ps-[calc(var(--spacing)*7-1px)]
              sm:*:data-[slot=autocomplete-input]:ps-[calc(var(--spacing)*8-1px)]
            `]: startAddon,
          },

          {
            [`[&>[data-slot=autocomplete-input]]:has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:pe-6.5`]:
              sizeValue === "sm",

            [`[&>[data-slot=autocomplete-input]]:has-[+[data-slot=autocomplete-trigger],+[data-slot=autocomplete-clear]]:pe-7`]:
              sizeValue !== "sm",
          },
          className,
        )}
        data-slot="autocomplete-input"
        render={<Input nativeInput size={sizeValue} />}
        {...props}
      />

      {showTrigger && (
        <AutocompleteTrigger
          className={cn(
            `
              outline-none border border-transparent rounded-md opacity-80 inline-flex shrink-0
              size-8 cursor-pointer transition-colors items-center top-1/2 justify-center absolute
              -translate-y-1/2
              hover:opacity-100
              [&_svg]:shrink-0 [&_svg]:pointer-events-none
              [&_svg:not-[class*='size-']]:size-4.5
              sm:size-7
              has-[+[data-slot=autocomplete-clear]]:hidden
              sm:[&_svg:not-[class*='size-']]:size-4
              pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11
              pointer-coarse:after:absolute
            `,

            {
              "end-0": sizeValue === "sm",
              "end-0.5": sizeValue !== "sm",
            },
          )}
          {...triggerProps}
        >
          <AutocompletePrimitive.Icon data-slot="autocomplete-icon">
            <ChevronsUpDownIcon />
          </AutocompletePrimitive.Icon>
        </AutocompleteTrigger>
      )}

      {showClear && (
        <AutocompleteClear
          className={cn(
            `
              outline-none border border-transparent rounded-md opacity-80 inline-flex shrink-0
              size-8 cursor-pointer transition-colors items-center top-1/2 justify-center absolute
              -translate-y-1/2
              hover:opacity-100
              [&_svg]:shrink-0 [&_svg]:pointer-events-none
              [&_svg:not-[class*='size-']]:size-4.5
              sm:size-7
              has-[+[data-slot=autocomplete-clear]]:hidden
              sm:[&_svg:not-[class*='size-']]:size-4
              pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11
              pointer-coarse:after:absolute
            `,

            {
              "end-0": sizeValue === "sm",
              "end-0.5": sizeValue !== "sm",
            },
          )}
          {...clearProps}
        >
          <XIcon />
        </AutocompleteClear>
      )}
    </AutocompletePrimitive.InputGroup>
  )
}
