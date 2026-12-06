//* Originally ported from: https://coss.com/ui

import { Dialog as CommandDialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "@bitcart/unocss-kit/utils"

import { CommandDialogBackdrop, CommandDialogPortal, CommandDialogViewport } from "../atoms/command"

export type CommandDialogPopupProps = CommandDialogPrimitive.Popup.Props & {}

export const CommandDialogPopup: React.FC<CommandDialogPopupProps> = ({
  className,
  children,
  ...props
}) => {
  return (
    <CommandDialogPortal>
      <CommandDialogBackdrop />
      <CommandDialogViewport>
        <CommandDialogPrimitive.Popup
          className={cn(
            `
              text-popover-foreground outline-none will-change-transform border rounded-lg
              bg-popover opacity-[calc(1-0.1*var(--nested-dialogs))] flex flex-col row-start-2
              max-h-105 max-w-xl min-h-0 min-w-0 w-full shadow-lg/5
              scale-[calc(1-0.1*var(--nested-dialogs))] transition-[scale,opacity,translate]
              duration-200 ease-in-out relative -translate-y-[calc(1.25rem*var(--nested-dialogs))]
              before:rounded-[calc(var(--radius-2xl)-1px)] before:bg-muted/72
              before:pointer-events-none before:shadow-[0_1px_black/4%] before:inset-0
              before:absolute
              data-ending-style:opacity-0 data-ending-style:scale-98
              data-starting-style:opacity-0 data-starting-style:scale-98
              data-nested-dialog-open:origin-top
              data-nested:data-ending-style:translate-y-8
              data-nested:data-starting-style:translate-y-8
              not-dark:bg-clip-padding
              dark:before:shadow-[0_-1px_white/6%]
              **:data-[slot=scroll-area-viewport]:data-has-overflow-y:pe-1
            `,

            className,
          )}
          data-slot="command-dialog-popup"
          {...props}
        >
          {children}
        </CommandDialogPrimitive.Popup>
      </CommandDialogViewport>
    </CommandDialogPortal>
  )
}
