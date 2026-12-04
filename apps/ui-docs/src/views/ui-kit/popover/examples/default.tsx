import { Button, Popover, PopoverContent, PopoverTrigger } from "@bitcart/ui-kit/components"

export const DefaultPopoverExample: React.FC = () => (
  <Popover>
    <PopoverTrigger render={<Button variant="outline" />}>Payout details</PopoverTrigger>

    <PopoverContent side="bottom">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Next payout</p>

        <p className="text-sm text-muted-foreground">
          0.0412 BTC leaves the hot wallet on the first business day of the month.
        </p>
      </div>
    </PopoverContent>
  </Popover>
)
