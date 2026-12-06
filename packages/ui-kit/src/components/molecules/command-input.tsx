//* Originally ported from: https://coss.com/ui

import { cn } from "@bitcart/unocss-kit/utils"
import { SearchIcon } from "lucide-react"

import { AutocompleteInput, type AutocompleteInputProps } from "./autocomplete-input"

export type CommandInputProps = AutocompleteInputProps & {}

export const CommandInput: React.FC<CommandInputProps> = ({ className, placeholder, ...props }) => {
  return (
    <div className="p-2.5">
      <AutocompleteInput
        className={cn(
          "shadow-none border-transparent! bg-transparent! before:hidden has-focus-visible:ring-0",
          className,
        )}
        placeholder={placeholder}
        startAddon={<SearchIcon />}
        {...props}
      />
    </div>
  )
}
