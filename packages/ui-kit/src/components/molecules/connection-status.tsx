import type { SocketConnectionHandle } from "@bitcart/core/types"
import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { Loader2Icon, RefreshCwIcon, WifiOffIcon } from "lucide-react"
import type React from "react"

import { Button } from "../atoms/button"

type SocketConnectionStatusBannerContentProps = {
  icon: React.ReactNode
  message: string | string[]
  onRetry?: () => void
}

const SocketConnectionStatusBannerContent: React.FC<SocketConnectionStatusBannerContentProps> = ({
  icon,
  message,
  onRetry,
}) => {
  const { t } = useLingui()

  return (
    <div
      role="status"
      className={cn(`
        text-xs text-muted-foreground px-5 py-3 border-b border-border bg-muted/40 flex flex-wrap
        gap-3 items-center justify-between
      `)}
    >
      <div className="flex flex-1 flex-col gap-4">
        {(Array.isArray(message) ? message : [message]).map((line, index) => (
          <div key={index} className="flex gap-2 items-start">
            {index === 0 && icon}
            <span>{line}</span>
          </div>
        ))}
      </div>

      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCwIcon />
          {t`Reconnect`}
        </Button>
      )}
    </div>
  )
}

export type SocketConnectionStatusBannerProps = {
  connectionHandle: SocketConnectionHandle
}

export const SocketConnectionStatusBanner: React.FC<SocketConnectionStatusBannerProps> = ({
  connectionHandle: {
    isConnected,
    isClientOnline,
    isReconnecting,
    isReconnectLimitReached,
    reconnect,
  },
}) => {
  const { t } = useLingui()

  if (isConnected) {
    return null
  } else if (isReconnecting) {
    return (
      <SocketConnectionStatusBannerContent
        icon={<Loader2Icon className="shrink-0 size-3.5 animate-spin" />}
        message={t`Connection lost, reconnecting...`}
      />
    )
  } else if (!isClientOnline) {
    const bannerMessage = [
      t`Connection lost: you are offline. Please retry once your Internet connection is restored.`,
      t`If the issue persists despite having a stable Internet connection, please contact support.`,
    ]

    return (
      <SocketConnectionStatusBannerContent
        icon={<WifiOffIcon className="shrink-0 size-3.5" />}
        message={bannerMessage}
        onRetry={reconnect}
      />
    )
  } else if (isReconnectLimitReached) {
    const bannerMessage = [
      t`Connection lost: unable to connect to the server.`,
      t`Please try reconnecting later and contact support if the issue persists.`,
    ]

    return (
      <SocketConnectionStatusBannerContent
        icon={<WifiOffIcon className="shrink-0 size-3.5" />}
        message={bannerMessage}
        onRetry={reconnect}
      />
    )
  } else return null
}
