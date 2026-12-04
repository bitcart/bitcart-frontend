import { Spinner } from "@bitcart/ui-kit/components"

export const DefaultSpinnerExample: React.FC = () => (
  <div className="flex flex-wrap gap-6 items-center justify-center">
    <Spinner className="size-4" />
    <Spinner className="size-6" />
    <Spinner className="size-8" />
  </div>
)
