//* Originally ported from: https://ui.shadcn.com

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "@bitcart/unocss-kit/utils"

export type AvatarProps = AvatarPrimitive.Root.Props & {
  size?: "default" | "sm" | "lg"
}

export const Avatar: React.FC<AvatarProps> = ({ className, size = "default", ...props }) => {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        `
          group/avatar rounded-full flex shrink-0 size-8 select-none relative
          after:border after:border-border after:rounded-full after:inset-0 after:absolute
          after:mix-blend-darken
          data-[size=lg]:size-10
          data-[size=sm]:size-6
          dark:after:mix-blend-lighten
        `,

        className,
      )}
      {...props}
    />
  )
}

export type AvatarImageProps = AvatarPrimitive.Image.Props & {}

export const AvatarImage: React.FC<AvatarImageProps> = ({ className, ...props }) => {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("rounded-full size-full aspect-square object-cover", className)}
      {...props}
    />
  )
}

export type AvatarStaticImageProps = React.ComponentProps<"img"> & {}

//* Unlike `AvatarImage`, part of the server HTML instead of rendered once loaded: no fallback.
export const AvatarStaticImage: React.FC<AvatarStaticImageProps> = ({
  className,
  alt,
  ...props
}) => {
  return (
    <img
      data-slot="avatar-image"
      alt={alt}
      className={cn("rounded-full size-full aspect-square object-cover", className)}
      {...props}
    />
  )
}

export type AvatarFallbackProps = AvatarPrimitive.Fallback.Props & {}

export const AvatarFallback: React.FC<AvatarFallbackProps> = ({ className, ...props }) => {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        `
          text-sm text-muted-foreground rounded-full bg-muted flex size-full items-center
          justify-center
          group-data-[size=sm]/avatar:text-xs
        `,

        className,
      )}
      {...props}
    />
  )
}
