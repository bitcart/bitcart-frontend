//* Originally ported from: https://ui.shadcn.com

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "@bitcart/unocss-kit/utils"
import { XIcon } from "lucide-react"

import { DialogOverlay, DialogPortal } from "../atoms/dialog"

export type DialogContentProps = DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}

export const DialogContent: React.FC<DialogContentProps> = ({
  className,
  children,
  showCloseButton = true,
  ...props
}) => {
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          `
            p-6 outline-none border rounded-lg bg-background gap-4 grid max-w-[calc(100%-2rem)]
            w-full shadow-lg translate-[-50%] duration-200 left-[50%] top-[50%] fixed z-50
            sm:max-w-lg
            data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95
            data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95
          `,

          className,
        )}
        {...props}
      >
        {children}

        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className={cn(`
              rounded-xs opacity-70 ring-offset-background transition-opacity right-4 top-4 absolute
              data-open:text-muted-foreground data-open:bg-accent
              focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2
              hover:opacity-100
              [&_svg]:shrink-0 [&_svg]:pointer-events-none
              [&_svg:not-[class*='size-']]:size-4
              disabled:pointer-events-none
            `)}
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}
