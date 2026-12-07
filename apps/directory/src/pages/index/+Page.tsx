import { LinkButton, SearchField } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import { Plus } from "lucide-react"

import { CatalogFilter, CatalogOverview, useCatalogLookup } from "#/entities/catalog"

export default function Page() {
  const { t } = useLingui()
  const catalogLookup = useCatalogLookup()

  return (
    <div
      className={cn(`
        mx-auto px-4 pb-10 pt-4 flex flex-col gap-8 max-w-7xl w-full relative
        lg:px-8 lg:gap-10
        md:px-6
      `)}
    >
      {/* Header Section */}
      <div className="pt-6 text-center">
        <h1 className="text-4xl font-bold mb-4">Bitcart Directory</h1>

        <p className="text-xl text-muted-foreground mx-auto mb-8 max-w-3xl">
          <Trans>
            Discover apps, hosting providers, and merchants using Bitcart for cryptocurrency
            payments. Join the growing ecosystem of businesses accepting Bitcoin and other
            cryptocurrencies.
          </Trans>
        </p>

        <div className="py-4 flex flex-col gap-4 items-center justify-center md:flex-row">
          <div className="max-w-lg w-full lg:max-w-md">
            <SearchField
              value={catalogLookup.searchTerm}
              onChange={catalogLookup.setSearchTerm}
              placeholder={t`Search entries...`}
            />
          </div>

          <div className="flex gap-3 max-w-lg lg:max-w-md max-md:w-full max-md:justify-between">
            <CatalogFilter state={catalogLookup.filters} controls={catalogLookup.filterControls} />

            <LinkButton href="/submit" size="lg">
              <Plus className="size-5" aria-hidden="true" />
              <span>{t`Submit New Entry`}</span>
            </LinkButton>
          </div>
        </div>
      </div>

      <CatalogOverview
        data={catalogLookup.result}
        filters={catalogLookup.filters}
        filterControls={catalogLookup.filterControls}
        className="mx-auto"
      />
    </div>
  )
}
