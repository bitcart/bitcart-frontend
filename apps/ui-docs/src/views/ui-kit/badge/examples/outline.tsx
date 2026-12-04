import { Badge } from "@bitcart/ui-kit/components"
import { BitcartLogoIcon } from "@bitcart/ui-kit/icons"

export const OutlineBadgeExample: React.FC = () => (
  <div className="flex flex-wrap gap-3 items-center justify-center">
    <Badge variant="outline">Outline</Badge>

    <Badge variant="outline">
      <BitcartLogoIcon />
      Outline
    </Badge>
  </div>
)
