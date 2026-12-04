import { Button } from "@bitcart/ui-kit/components"
import { BitcartLogoIcon } from "@bitcart/ui-kit/icons"

export const WhiteButtonExample: React.FC = () => (
  <div className="p-4 rounded-md bg-primary flex flex-col gap-4">
    <div className="flex flex-wrap gap-4 items-center justify-center">
      <Button variant="white" size="sm">
        White sm
      </Button>

      <Button variant="white" size="default">
        White default
      </Button>

      <Button variant="white" size="lg">
        White lg
      </Button>
    </div>

    <div className="flex flex-wrap gap-4 items-center justify-center">
      <Button variant="white" size="xl">
        White xl
      </Button>

      <Button disabled variant="white" size="xl">
        White xl disabled
      </Button>
    </div>

    <div className="flex flex-wrap gap-4 items-center justify-center">
      <Button variant="white" size="icon-sm">
        <BitcartLogoIcon />
      </Button>

      <Button variant="white" size="icon">
        <BitcartLogoIcon />
      </Button>

      <Button variant="white" size="icon-lg">
        <BitcartLogoIcon />
      </Button>

      <Button disabled variant="white" size="icon-lg">
        <BitcartLogoIcon />
      </Button>
    </div>
  </div>
)
