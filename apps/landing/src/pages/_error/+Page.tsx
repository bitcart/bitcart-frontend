import { ErrorPageTemplate } from "@bitcart/ui-kit/components"
import type { ErrorDisplayAttributes } from "@bitcart/ui-kit/types"
import { useNotFoundTracking } from "@bitcart/vike-app-sdk/telemetry"
import { useLingui } from "@lingui/react/macro"
import { useMemo } from "react"
import { usePageContext } from "vike-react/usePageContext"
import { reload } from "vike/client/router"

export function Page() {
  const { t } = useLingui()
  const { abortReason, abortStatusCode, is404 } = usePageContext()

  useNotFoundTracking()

  const errorStatusCode = useMemo(() => {
    if (typeof abortReason === "object" && abortReason?.notAdmin) {
      return 403
    } else {
      return abortStatusCode ?? (is404 ? 404 : 500)
    }
  }, [abortReason, abortStatusCode, is404])

  const errorMeta: Partial<ErrorDisplayAttributes> = useMemo(() => {
    if (typeof abortReason === "object" && abortReason?.notAdmin) {
      return { message: t`You cannot access this page because you are not an administrator.` }
    } else {
      return { message: typeof abortReason === "string" ? abortReason : undefined }
    }
  }, [abortReason, t])

  return (
    <ErrorPageTemplate
      handleRetry={reload}
      statusCode={errorStatusCode}
      message={errorMeta.message}
    >
      <p className="text-sm text-muted-foreground">
        {is404
          ? t`If you believe this is a problem on our side, please contact support.`
          : t`Please try refreshing the page or contact support if the problem persists.`}
      </p>
    </ErrorPageTemplate>
  )
}
