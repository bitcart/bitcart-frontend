import { Badge, Button } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"

export type CatalogFilterOptionProps = {
  isActive: boolean
  icon: React.ReactNode
  label: string
  badgeLabel: string | number
  onClick: VoidFunction
}

export const CatalogFilterOption: React.FC<CatalogFilterOptionProps> = ({
  isActive,
  icon,
  label,
  badgeLabel,
  onClick,
}) => (
  <Button
    variant={isActive ? "accent" : "ghost"}
    onClick={onClick}
    aria-pressed={isActive}
    aria-label={`${label} (${badgeLabel})`}
    className={cn(
      "w-full transition-none justify-between important:px-3 focus-visible:ring-transparent",

      {
        "text-foreground": isActive,
      },
    )}
  >
    {icon}

    <span className="text-left flex-1" aria-hidden="true">
      {label}
    </span>

    {isActive ? (
      <Badge className="ml-auto min-w-6 tabular-nums" aria-hidden="true">
        {badgeLabel}
      </Badge>
    ) : (
      <span
        className={cn(`
          text-sm text-muted-foreground font-medium ml-auto px-2 text-center min-w-6 tabular-nums
        `)}
        aria-hidden="true"
      >
        {badgeLabel}
      </span>
    )}
  </Button>
)
