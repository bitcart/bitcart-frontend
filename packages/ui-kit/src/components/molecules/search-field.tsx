import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { SearchIcon, X } from "lucide-react"
import { useCallback } from "react"

import { Button } from "../atoms/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  type InputGroupInputProps,
} from "../atoms/input-group"

export type SearchFieldProps = Pick<InputGroupInputProps, "placeholder"> & {
  value: string
  onChange: (value: string) => void
  className?: string
}

export const SearchField: React.FC<SearchFieldProps> = ({
  value,
  onChange: setValue,
  placeholder,
  className,
}) => {
  const { t } = useLingui()

  const handleChange = useCallback(
    ({ target }: React.ChangeEvent<HTMLInputElement>) => setValue(target.value),
    [setValue],
  )

  const handleReset = useCallback(() => setValue(""), [setValue])

  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        <SearchIcon className="text-muted-foreground/80 size-4.5" />
      </InputGroupAddon>

      <InputGroupInput
        autoComplete="off"
        type="text"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={handleChange}
        size="sm"
      />

      <InputGroupAddon align="inline-end" className={cn({ hidden: value.length === 0 })}>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={handleReset}
          title={t`Clear`}
          aria-label={t`Clear`}
        >
          <X className="size-4.5" />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  )
}
