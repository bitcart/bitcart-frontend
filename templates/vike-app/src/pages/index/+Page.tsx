import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"

export default function Page() {
  const { t } = useLingui()

  return (
    <div
      className={cn(`
        px-4 py-16 flex items-center justify-center min-h-dvh
        md:min-h-[calc(100dvh-4rem)]
      `)}
    >
      <h1 className="text-4xl font-bold text-center sm:text-6xl">{t`Hello, World!`}</h1>
    </div>
  )
}
