import {
  Alert,
  AlertDescription,
  AlertTitle,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  LinkButton,
} from "@bitcart/ui-kit/components"
import { Trans, useLingui } from "@lingui/react/macro"
import { ArrowLeft, Info } from "lucide-react"

import { CatalogSubmissionForm } from "#/features/catalog-submission"

export default function Page() {
  const { t } = useLingui()

  return (
    <div className="pt-4 bg-background min-h-screen">
      <div className="mx-auto px-4 py-8 flex flex-col gap-8 max-w-4xl lg:px-8 md:px-6">
        <div className="flex justify-between">
          <LinkButton href="/" variant="ghost">
            <ArrowLeft className="mr-2" aria-hidden="true" />
            <span>{t`Back to Directory`}</span>
          </LinkButton>
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">{t`Submit New Entry`}</h1>

          <p className="text-lg text-muted-foreground">
            {t`Add your app, hosting service, or merchant to the Bitcart Directory`}
          </p>
        </div>

        <Alert variant="accent">
          <Info className="size-5" />
          <AlertTitle>{t`How it works:`}</AlertTitle>

          <AlertDescription>
            <Trans>
              This form will create a GitHub issue with your submission details. Our team will
              review your entry and add it to the directory if approved.
            </Trans>
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>
              <h2>{t`Entry Details`}</h2>
            </CardTitle>
          </CardHeader>

          <CardContent>
            <CatalogSubmissionForm />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
