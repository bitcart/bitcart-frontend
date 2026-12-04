import { Separator } from "@bitcart/ui-kit/components"

export const HorizontalSeparatorExample: React.FC = () => (
  <div className="flex flex-col gap-4 max-w-xs w-full">
    <div className="flex flex-col gap-1">
      <h4 className="text-sm font-medium">Bitcart</h4>
      <p className="text-sm text-muted-foreground">Self-hosted payment processor</p>
    </div>

    <Separator />

    <div className="text-sm flex gap-4 items-center">
      <span>Docs</span>
      <span>Source</span>
      <span>Community</span>
    </div>
  </div>
)
