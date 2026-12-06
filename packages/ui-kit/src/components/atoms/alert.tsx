//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"
import { type VariantProps } from "class-variance-authority"

import { alertVariants } from "./alert-variants"

export type AlertProps = React.ComponentProps<"div"> & VariantProps<typeof alertVariants> & {}

export const Alert: React.FC<AlertProps> = ({ className, variant, ...props }) => {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

export type AlertTitleProps = React.ComponentProps<"div"> & {}

export const AlertTitle: React.FC<AlertTitleProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="alert-title"
      className={cn("tracking-tight font-medium col-start-2 min-h-4 line-clamp-1", className)}
      {...props}
    />
  )
}

export type AlertDescriptionProps = React.ComponentProps<"div"> & {}

export const AlertDescription: React.FC<AlertDescriptionProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        `
          text-sm text-muted-foreground gap-1 grid col-start-2 justify-items-start
          [&_p]:leading-relaxed
        `,
        className,
      )}
      {...props}
    />
  )
}
