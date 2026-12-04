import { Checkbox, Label } from "@bitcart/ui-kit/components"

export const DisabledCheckboxExample: React.FC = () => (
  <div className="flex flex-col gap-4">
    <div className="flex gap-3 items-center">
      <Checkbox id="checkbox-example-disabled" disabled />
      <Label htmlFor="checkbox-example-disabled">Enable notifications</Label>
    </div>

    <div className="flex gap-3 items-center">
      <Checkbox id="checkbox-example-disabled-checked" disabled defaultChecked />
      <Label htmlFor="checkbox-example-disabled-checked">Two-factor authentication</Label>
    </div>
  </div>
)
