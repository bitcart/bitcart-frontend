//* Originally ported from: https://ui.shadcn.com

import { cn } from "@bitcart/unocss-kit/utils"

export type CardProps = React.ComponentProps<"div"> & {}

export const Card: React.FC<CardProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card"
      className={cn(
        "text-card-foreground py-6 border rounded-lg bg-card flex flex-col gap-6 elevation-1",
        className,
      )}
      {...props}
    />
  )
}

export type CardHeaderProps = React.ComponentProps<"div"> & {}

export const CardHeader: React.FC<CardHeaderProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-header"
      className={cn(
        `
          [.border-b]:pb-6
          @container/card-header px-6 gap-2 grid auto-rows-min grid-rows-[auto_auto] items-start
          has-data-[slot=card-action]:grid-cols-[1fr_auto]
        `,

        className,
      )}
      {...props}
    />
  )
}

export type CardTitleProps = React.ComponentProps<"div"> & {}

export const CardTitle: React.FC<CardTitleProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

export type CardDescriptionProps = React.ComponentProps<"div"> & {}

export const CardDescription: React.FC<CardDescriptionProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export type CardActionProps = React.ComponentProps<"div"> & {}

export const CardAction: React.FC<CardActionProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-action"
      className={cn("row-span-2 col-start-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
}

export type CardContentProps = React.ComponentProps<"div"> & {}

export const CardContent: React.FC<CardContentProps> = ({ className, ...props }) => {
  return <div data-slot="card-content" className={cn("px-6", className)} {...props} />
}

export type CardFooterProps = React.ComponentProps<"div"> & {}

export const CardFooter: React.FC<CardFooterProps> = ({ className, ...props }) => {
  return (
    <div
      data-slot="card-footer"
      className={cn("[.border-t]:pt-6 px-6 flex items-center", className)}
      {...props}
    />
  )
}
