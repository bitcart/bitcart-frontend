import { Checkbox, Label } from "@bitcart/ui-kit/components"

export const CheckedCheckboxExample: React.FC = () => (
  <div className="flex gap-3 items-center">
    <Checkbox id="checkbox-example-newsletter" defaultChecked />
    <Label htmlFor="checkbox-example-newsletter">Subscribe to the newsletter</Label>
  </div>
)
