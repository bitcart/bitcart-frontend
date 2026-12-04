import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@bitcart/ui-kit/components"
import { ChevronsUpDownIcon } from "lucide-react"

export const DefaultCollapsibleExample: React.FC = () => (
  <Collapsible className="flex flex-col gap-2 w-80">
    <div className="px-4 flex gap-4 items-center justify-between">
      <h4 className="text-sm font-semibold">Connected wallets (3)</h4>

      <CollapsibleTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <ChevronsUpDownIcon />
        <span className="sr-only">Toggle</span>
      </CollapsibleTrigger>
    </div>

    <div className="text-sm font-mono px-4 py-2 border border-border rounded-md">bc1qxy2k…0wlh</div>

    <CollapsibleContent className="flex flex-col gap-2">
      <div className="text-sm font-mono px-4 py-2 border border-border rounded-md">
        bc1q9d3e…7klm
      </div>

      <div className="text-sm font-mono px-4 py-2 border border-border rounded-md">
        bc1p5cyx…4fnr
      </div>
    </CollapsibleContent>
  </Collapsible>
)
