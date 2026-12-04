import { Badge } from "@bitcart/ui-kit/components"
import { BitcartLogoIcon } from "@bitcart/ui-kit/icons"

export const SecondaryBadgeExample: React.FC = () => (
  <div className="flex flex-wrap gap-3 items-center justify-center">
    <Badge variant="secondary">Secondary</Badge>

    <Badge variant="secondary">
      <BitcartLogoIcon />
      Secondary
    </Badge>
  </div>
)
