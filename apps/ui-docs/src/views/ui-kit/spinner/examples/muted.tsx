import { Button, Spinner } from "@bitcart/ui-kit/components"

export const MutedSpinnerExample: React.FC = () => (
  <div className="flex flex-col gap-4 items-center">
    <div className="text-sm text-muted-foreground flex gap-2 items-center">
      <Spinner className="size-4" />
      <span>Fetching invoices…</span>
    </div>

    <Button disabled>
      <Spinner className="size-4" />
      Processing
    </Button>
  </div>
)
