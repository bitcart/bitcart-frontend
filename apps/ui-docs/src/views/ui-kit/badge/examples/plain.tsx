import { Badge } from "@bitcart/ui-kit/components"
import { BitcartLogoIcon } from "@bitcart/ui-kit/icons"

export const PlainBadgeExample: React.FC = () => (
  <div className="flex flex-wrap gap-3 items-center justify-center">
    <Badge variant="plain">Plain</Badge>

    <Badge variant="plain">
      <BitcartLogoIcon />
      Plain
    </Badge>
  </div>
)
