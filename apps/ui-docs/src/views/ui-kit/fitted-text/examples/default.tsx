import { FittedText } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"

const STEPS = [
  {},
  { fontSize: "1.5rem", lineHeight: "2rem" },
  { fontSize: "1.25rem", lineHeight: "1.75rem" },
]

export const DefaultFittedTextExample: React.FC = () => (
  <div
    className={cn(`
      p-4 border border-border rounded-lg max-w-full min-w-32 w-72 resize-x overflow-hidden
    `)}
  >
    <FittedText steps={STEPS}>
      <span className="text-3xl tracking-tight font-bold block whitespace-nowrap tabular-nums">
        1,234,567.89 <span className="text-base text-muted-foreground font-medium">USDT</span>
      </span>
    </FittedText>
  </div>
)
