import { Checkbox, Label } from "@bitcart/ui-kit/components"

export const DefaultCheckboxExample: React.FC = () => (
  <div className="flex gap-3 items-center">
    <Checkbox id="checkbox-example-terms" />
    <Label htmlFor="checkbox-example-terms">Accept terms and conditions</Label>
  </div>
)
