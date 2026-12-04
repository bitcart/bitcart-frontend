import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@bitcart/ui-kit/components"
import { ChevronsUpDownIcon } from "lucide-react"

export const OpenCollapsibleExample: React.FC = () => (
  <Collapsible defaultOpen className="flex flex-col gap-2 w-80">
    <div className="px-4 flex gap-4 items-center justify-between">
      <h4 className="text-sm font-semibold">Recent invoices</h4>

      <CollapsibleTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <ChevronsUpDownIcon />
        <span className="sr-only">Toggle</span>
      </CollapsibleTrigger>
    </div>

    <CollapsibleContent className="flex flex-col gap-2">
      <div className="text-sm px-4 py-2 border border-border rounded-md">#1042 — 0.0012 BTC</div>
      <div className="text-sm px-4 py-2 border border-border rounded-md">#1041 — 0.0210 BTC</div>
      <div className="text-sm px-4 py-2 border border-border rounded-md">#1040 — 0.0035 BTC</div>
    </CollapsibleContent>
  </Collapsible>
)
