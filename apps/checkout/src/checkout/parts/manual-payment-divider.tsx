import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"

export const LabeledDivider = ({ label, className }: { label: string; className?: string }) => (
  <div className={cn("text-xs text-muted-foreground flex gap-3 items-center", className)}>
    <span aria-hidden className="bg-border flex-1 h-px" />
    {label}
    <span aria-hidden className="bg-border flex-1 h-px" />
  </div>
)

export const ManualPaymentDivider = ({ className }: { className?: string }) => {
  const { t } = useLingui()

  return <LabeledDivider label={t`or send it yourself`} className={className} />
}
