import { Button } from "@bitcart/ui-kit/components"
import { BitcartLogoIcon } from "@bitcart/ui-kit/icons"

export const LinkButtonExample: React.FC = () => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-wrap gap-4 items-center justify-center">
      <Button variant="link" size="sm">
        Link sm
      </Button>

      <Button variant="link" size="default">
        Link default
      </Button>

      <Button variant="link" size="lg">
        Link lg
      </Button>
    </div>

    <div className="flex flex-wrap gap-4 items-center justify-center">
      <Button variant="link" size="xl">
        Link xl
      </Button>

      <Button disabled variant="link" size="xl">
        Link xl disabled
      </Button>
    </div>

    <div className="flex flex-wrap gap-4 items-center justify-center">
      <Button variant="link" size="icon-sm">
        <BitcartLogoIcon />
      </Button>

      <Button variant="link" size="icon">
        <BitcartLogoIcon />
      </Button>

      <Button variant="link" size="icon-lg">
        <BitcartLogoIcon />
      </Button>

      <Button disabled variant="link" size="icon-lg">
        <BitcartLogoIcon />
      </Button>
    </div>
  </div>
)
