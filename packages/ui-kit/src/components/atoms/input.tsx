//* Originally ported from: https://coss.com/ui

import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@bitcart/unocss-kit/utils"

export type InputProps = Omit<
  InputPrimitive.Props & React.RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: "sm" | "default" | "lg" | number
  unstyled?: boolean
  nativeInput?: boolean
}

export const Input: React.FC<InputProps> = ({
  className,
  size = "default",
  unstyled = false,
  nativeInput = false,
  style,
  ...props
}) => {
  const nativeStyle = typeof style === "function" ? undefined : style

  const inputClassName = cn(
    `
      leading-8.5 px-[calc(var(--spacing)*3-1px)] outline-none rounded-[inherit] h-8.5 min-w-0
      w-full [transition:background-color_5000000s_ease-in-out_0s]
      placeholder:text-muted-foreground/72
      sm:leading-7.5 sm:h-7.5
    `,

    {
      "leading-7.5 px-[calc(var(--spacing)*2.5-1px)] h-7.5 sm:leading-6.5 sm:h-6.5": size === "sm",
      "leading-9.5 h-9.5 sm:leading-8.5 sm:h-8.5": size === "lg",

      [`
        [&::-webkit-search-cancel-button]:appearance-none
        [&::-webkit-search-decoration]:appearance-none
        [&::-webkit-search-results-button]:appearance-none
        [&::-webkit-search-results-decoration]:appearance-none
      `]: props.type === "search",

      [`
        text-muted-foreground
        file:text-sm file:text-foreground file:font-medium file:me-3 file:bg-transparent
      `]: props.type === "file",
    },
  )

  return (
    <span
      className={cn(
        {
          [`
            text-base text-foreground border border-input rounded-lg bg-background inline-flex
            w-full ring-ring/24 shadow-xs/5 transition-shadow relative
            sm:text-sm
            has-aria-invalid:border-destructive/36
            has-focus-visible:border-ring has-focus-visible:ring-[3px]
            before:rounded-[calc(var(--radius-lg)-1px)] before:pointer-events-none before:inset-0
            before:absolute
            dark:bg-input/32
            has-autofill:bg-foreground/4
            has-disabled:opacity-64
            has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none
            not-dark:bg-clip-padding
            has-focus-visible:has-aria-invalid:border-destructive/64
            has-focus-visible:has-aria-invalid:ring-destructive/16
            dark:has-autofill:bg-foreground/8
            dark:has-aria-invalid:ring-destructive/24
            not-has-disabled:not-has-focus-visible:before:shadow-[0_1px_black/4%]
            dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_white/6%]
          `]: !unstyled,
        },

        className,
      )}
      data-size={size}
      data-slot="input-control"
    >
      {nativeInput ? (
        <input
          className={inputClassName}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          {...props}
          style={nativeStyle}
        />
      ) : (
        <InputPrimitive
          className={inputClassName}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          {...props}
          style={style}
        />
      )}
    </span>
  )
}
