import { Input } from "@bitcart/ui-kit/components"

export const DefaultInputExample: React.FC = () => (
  <div className="flex flex-col gap-4 max-w-xs w-full">
    <Input size="sm" placeholder="Small" />
    <Input size="default" placeholder="Default" />
    <Input size="lg" placeholder="Large" />
  </div>
)
