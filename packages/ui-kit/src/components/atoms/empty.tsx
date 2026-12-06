//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"
import { cva, type VariantProps } from "class-variance-authority"

export type EmptyProps = React.ComponentProps<"div"> & {}

export const Empty: React.FC<EmptyProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="empty"
      className={cn(
        `
          p-6 text-center rounded-lg border-dashed flex flex-1 flex-col gap-6 min-w-0 text-balance
          items-center justify-center
          md:p-12
        `,

        className,
      )}
      {...props}
    />
  )
}

export type EmptyHeaderProps = React.ComponentProps<"div"> & {}

export const EmptyHeader: React.FC<EmptyHeaderProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="empty-header"
      className={cn("text-center flex flex-col gap-2 max-w-sm items-center", className)}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:shrink-0 [&_svg]:pointer-events-none",

  {
    variants: {
      variant: {
        default: "bg-transparent",

        icon: `
          text-foreground rounded-lg bg-muted flex shrink-0 size-10 items-center justify-center
          [&_svg:not-[class*='size-']]:size-6
        `,
      },
    },

    defaultVariants: {
      variant: "default",
    },
  },
)

export type EmptyMediaProps = React.ComponentProps<"div"> &
  VariantProps<typeof emptyMediaVariants> & {}

export const EmptyMedia: React.FC<EmptyMediaProps> = ({
  className,
  variant = "default",
  ...props
}) => {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

export type EmptyTitleProps = React.ComponentProps<"div"> & {}

export const EmptyTitle: React.FC<EmptyTitleProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="empty-title"
      className={cn("text-lg tracking-tight font-medium", className)}
      {...props}
    />
  )
}

export type EmptyDescriptionProps = React.ComponentProps<"p"> & {}

export const EmptyDescription: React.FC<EmptyDescriptionProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        `
          text-sm/relaxed text-muted-foreground
          [&>a:hover]:text-primary-text
          [&>a]:underline [&>a]:underline-offset-4
        `,

        className,
      )}
      {...props}
    />
  )
}

export type EmptyContentProps = React.ComponentProps<"div"> & {}

export const EmptyContent: React.FC<EmptyContentProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "text-sm flex flex-col gap-4 max-w-sm min-w-0 w-full text-balance items-center",
        className,
      )}
      {...props}
    />
  )
}
