//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { type VariantProps } from "class-variance-authority"
import { useMemo } from "react"

import { fieldVariants } from "./field-variants"
import { Label } from "./label"
import { Separator } from "./separator"

export type FieldSetProps = React.ComponentProps<"fieldset"> & {}

export const FieldSet: React.FC<FieldSetProps> = ({ className, ...props }) => {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className,
      )}
      {...props}
    />
  )
}

export type FieldLegendProps = React.ComponentProps<"legend"> & {
  variant?: "legend" | "label"
}

export const FieldLegend: React.FC<FieldLegendProps> = ({
  className,
  variant = "legend",
  ...props
}) => {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "font-medium mb-3",
        "data-[variant=legend]:text-base",
        "data-[variant=label]:text-sm",
        className,
      )}
      {...props}
    />
  )
}

export type FieldGroupProps = React.ComponentProps<"div"> & {}

export const FieldGroup: React.FC<FieldGroupProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="field-group"
      className={cn(
        `
          group/field-group @container/field-group flex flex-col gap-7 w-full
          [&>[data-slot=field-group]]:gap-4
          data-[slot=checkbox-group]:gap-3
        `,

        className,
      )}
      {...props}
    />
  )
}

export type FieldProps = React.ComponentProps<"div"> & VariantProps<typeof fieldVariants> & {}

export const Field: React.FC<FieldProps> = ({ className, orientation = "vertical", ...props }) => {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

export type FieldContentProps = React.ComponentProps<"div"> & {}

export const FieldContent: React.FC<FieldContentProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content leading-snug flex flex-1 flex-col gap-1.5", className)}
      {...props}
    />
  )
}

export type FieldLabelProps = React.ComponentProps<typeof Label> & {
  hasRedAsterisk?: boolean
}

export const FieldLabel: React.FC<FieldLabelProps> = ({
  hasRedAsterisk,
  className,
  children,
  ...props
}) => {
  const { t } = useLingui()

  return (
    <Label
      data-slot="field-label"
      className={cn(
        `
          group/field-label peer/field-label leading-snug flex gap-2 w-fit
          group-data-[disabled=true]/field:opacity-50
        `,

        `
          has-[>[data-slot=field]]:border has-[>[data-slot=field]]:rounded-md
          has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:w-full
          [&>*]:data-[slot=field]:p-4
        `,

        `
          has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5
          dark:has-data-[state=checked]:bg-primary/10
        `,

        {
          [`
            after:text-destructive-foreground after:leading-none after:font-medium
            after:content-['*'] after:left--1.5 after:top--0.5 after:relative
          `]: hasRedAsterisk,
        },

        className,
      )}
      {...props}
    >
      {children}
      {hasRedAsterisk && <span className="sr-only">{` ${t`(required)`}`}</span>}
    </Label>
  )
}

export type FieldTitleProps = React.ComponentProps<"div"> & {}

export const FieldTitle: React.FC<FieldTitleProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="field-label"
      className={cn(
        `
          text-sm leading-snug font-medium flex gap-2 w-fit items-center
          group-data-[disabled=true]/field:opacity-50
        `,

        className,
      )}
      {...props}
    />
  )
}

export type FieldDescriptionProps = React.ComponentProps<"p"> & {}

export const FieldDescription: React.FC<FieldDescriptionProps> = ({ className, ...props }) => {
  return (
    <p
      data-slot="field-description"
      className={cn(
        `
          group-has-data-[orientation=horizontal]/field:text-balance
          text-sm text-muted-foreground leading-normal font-normal
        `,

        "last:mt-0 [[data-variant=legend]+&]:-mt-1.5 nth-last-2:-mt-1",
        "[&>a:hover]:text-primary-text [&>a]:underline [&>a]:underline-offset-4",
        className,
      )}
      {...props}
    />
  )
}

export type FieldSeparatorProps = React.ComponentProps<"div"> & {
  children?: React.ReactNode
}

export const FieldSeparator: React.FC<FieldSeparatorProps> = ({
  children,
  className,
  ...props
}) => {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "text-sm h-5 relative -my-2 group-data-[variant=outline]/field-group:-mb-2",
        className,
      )}
      {...props}
    >
      <Separator className="inset-0 top-1/2 absolute" />

      {children && (
        <span
          className="text-muted-foreground mx-auto px-2 bg-background w-fit block relative"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  )
}

export type FieldErrorProps = React.ComponentProps<"div"> & {
  errors?: ({ message?: string } | undefined)[]
}

export const FieldError: React.FC<FieldErrorProps> = ({
  className,
  children,
  errors,
  ...props
}) => {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="ml-4 list-disc flex flex-col gap-1">
        {uniqueErrors.map((error, index) => error?.message && <li key={index}>{error.message}</li>)}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      data-slot="field-error"
      className={cn("text-sm text-destructive-foreground font-normal", className)}
      {...props}
    >
      {content}
    </div>
  )
}
