import { Card } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"

type CheckoutCardProps = {
  className?: string
  children: React.ReactNode
}

export const CheckoutCard = ({ className, children }: CheckoutCardProps) => {
  return (
    <Card
      className={cn(
        `
          py-0 border-0 rounded-2xl gap-0 max-w-md w-full shadow-2xl relative overflow-hidden
          dark:border
        `,
        className,
      )}
    >
      {children}
    </Card>
  )
}
