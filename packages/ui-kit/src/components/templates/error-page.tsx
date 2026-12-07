import { cn } from "@bitcart/unocss-kit/utils"
import { useLingui } from "@lingui/react/macro"
import { AlertCircle, Home, Lock, RefreshCw, ShieldAlert } from "lucide-react"
import { useMemo } from "react"

import type { ErrorDisplayAttributes } from "#/types"

import { Button } from "../atoms/button"
import { LinkButton } from "../atoms/link-button"

//* Client errors that a later attempt can still get past: Request Timeout and Too Many Requests.
const RETRYABLE_CLIENT_ERROR_STATUS_CODES = new Set([408, 429])

const isRetryableStatusCode = (statusCode: number) =>
  statusCode < 400 || statusCode >= 500 || RETRYABLE_CLIENT_ERROR_STATUS_CODES.has(statusCode)

export type ErrorPageTemplateProps = Partial<ErrorDisplayAttributes> & {
  statusCode: number
  handleRetry?: VoidFunction
  className?: string
  children?: React.ReactNode
}

export const ErrorPageTemplate: React.FC<ErrorPageTemplateProps> = ({
  statusCode,
  handleRetry,
  className,
  children,
  ...props
}) => {
  const { t } = useLingui()

  const { title, icon, message }: ErrorDisplayAttributes = useMemo(() => {
    switch (statusCode) {
      case 401: {
        return {
          title: t`Authentication Required`,
          icon: props.icon ?? <Lock className="text-warning size-16" />,

          message:
            props.message ??
            t`You cannot access this page because you are not logged in. Please log in.`,
        }
      }

      case 403: {
        return {
          title: t`Access Denied`,
          icon: props.icon ?? <ShieldAlert className="text-destructive-foreground size-16" />,
          message: props.message ?? t`You do not have permission to access this page.`,
        }
      }

      case 404: {
        return {
          title: t`Page Not Found`,
          icon: props.icon ?? <AlertCircle className="text-warning size-16" />,
          message: props.message ?? t`This page does not exist.`,
        }
      }

      case 500: {
        return {
          title: t`Server Error`,
          icon: props.icon ?? <AlertCircle className="text-destructive-foreground size-16" />,
          message: props.message ?? t`Something went wrong. Try again later.`,
        }
      }

      default: {
        return {
          title: t`Error`,
          icon: props.icon ?? <AlertCircle className="text-destructive-foreground size-16" />,
          message: props.message ?? t`Something went wrong. Try again later.`,
        }
      }
    }
  }, [props.icon, props.message, statusCode, t])

  return (
    <div className={cn("bg-background flex min-h-screen items-center justify-center", className)}>
      <div className="px-4 text-center max-w-lg md:px-6">
        <div className="mb-6 flex justify-center">
          <div className="p-4 rounded-full bg-muted">{icon}</div>
        </div>

        <div className="mb-4">
          <span className="text-6xl text-primary-text font-bold sm:text-7xl">{statusCode}</span>
        </div>

        <h1 className="text-2xl font-bold mb-4 sm:text-3xl">{title}</h1>
        <p className="text-base text-muted-foreground leading-relaxed mb-8 sm:text-lg">{message}</p>

        <div className="flex flex-col gap-4 justify-center sm:flex-row">
          <LinkButton href="/" size="lg">
            <Home className="size-5" />
            <span>{t`Go Home`}</span>
          </LinkButton>

          {handleRetry && isRetryableStatusCode(statusCode) && (
            <Button size="lg" variant="outline" onClick={handleRetry}>
              <RefreshCw className="size-5" />
              <span>{t`Try Again`}</span>
            </Button>
          )}
        </div>

        {children && <div className="mt-8 pt-8 border-t border-muted">{children}</div>}
      </div>
    </div>
  )
}
