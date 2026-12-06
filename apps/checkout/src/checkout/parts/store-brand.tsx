import type { ClassName } from "@bitcart/core/types"
import { BitcartWordmarkIcon } from "@bitcart/ui-kit/icons"
import type { BasicThemeMode } from "@bitcart/ui-kit/types"
import { cn } from "@bitcart/unocss-kit/utils"

import { useCheckout } from "../hooks"
import type { CheckoutLogo } from "../model"

//! Backdrop colors ignore the theme and the merchant palette: each one reproduces the neutral
//! background of the image's original mode.
const BACKDROP_CLASS_NAMES: Record<BasicThemeMode, ClassName> = {
  light: "bg-white",
  // oxlint-disable-next-line better-unocss/no-restricted-classes -- see above
  dark: "bg-neutral-900",
}

export const StoreImage = ({
  image,
  alt,
  className,
}: {
  image: CheckoutLogo
  alt: string
  className?: string
}) =>
  image.backdrop ? (
    <span
      data-logo-backdrop={image.backdrop}
      className={cn(
        "px-2 py-1 rounded-md inline-flex justify-center",
        BACKDROP_CLASS_NAMES[image.backdrop],
        className,
      )}
    >
      <img src={image.url} alt={alt} className="h-full max-w-full min-w-0 w-auto object-contain" />
    </span>
  ) : (
    <img src={image.url} alt={alt} className={cn("object-contain", className)} />
  )

const BRAND_SIZES = {
  default: {
    image: "h-8",
    icon: "rounded-lg size-8",
    gap: "gap-2.5",
    name: "text-[15px] leading-snug tracking-tight font-bold wrap-break-word",
  },

  sm: {
    image: "h-6",
    icon: "rounded-md size-6",
    gap: "gap-2",
    name: "text-sm font-medium truncate",
  },
} satisfies Record<string, Record<string, ClassName>>

export const StoreBrand = ({
  size = "default",
  className,
}: {
  size?: keyof typeof BRAND_SIZES
  className?: string
}) => {
  const { branding, store } = useCheckout()
  const { brand } = branding
  const sizes = BRAND_SIZES[size]

  if (brand.kind === "icon") {
    return (
      <div className={cn("flex min-w-0 items-center", sizes.gap, className)}>
        <StoreImage
          image={brand.icon}
          alt=""
          className={cn("shrink-0", sizes.icon, { "p-1": brand.icon.backdrop })}
        />

        <span className={cn("min-w-0", sizes.name)}>{store.name}</span>
      </div>
    )
  } else if (brand.kind === "logo") {
    return (
      <StoreImage
        image={brand.logo}
        alt={store.name}
        className={cn("max-w-full min-w-0 w-auto", sizes.image, className)}
      />
    )
  } else return <BitcartWordmarkIcon className={cn("shrink w-auto", sizes.image, className)} />
}
