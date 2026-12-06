import { Badge, Button } from "@bitcart/ui-kit/components"
import { cn } from "@bitcart/unocss-kit/utils"
import { Trans, useLingui } from "@lingui/react/macro"
import { X } from "lucide-react"

import type { CatalogLookup, CatalogLookupResult } from "../types"
import { CatalogEntryCard } from "./card"

export type CatalogOverviewProps = Pick<CatalogLookup, "filters" | "filterControls"> & {
  data: CatalogLookupResult
  className?: string
}

export const CatalogOverview: React.FC<CatalogOverviewProps> = ({
  data: { entries: filteredEntries },
  filters: { category, subcategory },
  filterControls,
  className,
}) => {
  const { t } = useLingui()

  return (
    <div className={cn("flex flex-col gap-6 w-full", className)}>
      {category !== "all" && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground font-medium pr-3">
            {t`Active filters:`}
          </span>

          <div className="flex gap-3">
            <Badge variant="default">
              <span className="capitalize">{category}</span>

              <Button
                onClick={filterControls.handleCategoryReset}
                size="icon-sm"
                variant="ghost"
                className="p-1 rounded-full size-a hover:bg-primary-foreground/20"
              >
                <X />
              </Button>
            </Badge>

            {subcategory && (
              <Badge variant="secondary">
                <span className="capitalize">{subcategory}</span>

                <Button
                  onClick={filterControls.handleSubcategoryReset}
                  size="icon-sm"
                  variant="ghost"
                  className="p-0.25 rounded-full size-a hover:bg-secondary-foreground/20"
                >
                  <X />
                </Button>
              </Badge>
            )}
          </div>

          <Button variant="link" size="sm" onClick={filterControls.handleFiltersReset}>
            {t`Clear all`}
          </Button>
        </div>
      )}

      {filteredEntries.length === 0 ? (
        <div
          className={cn(`
            py-12 text-center flex flex-col gap-2 h-70 items-center justify-center
            md:h-110
          `)}
        >
          <p className="text-lg text-muted-foreground">
            {t`No entries found matching your criteria.`}
          </p>

          <p className="text-muted-foreground/70">
            {t`Try adjusting your filters or search query.`}
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">
              <span className="capitalize">{category === "all" ? t`All Entries` : category}</span>

              {subcategory && (
                <span>
                  <span>{` - `}</span>
                  <span className="capitalize">{subcategory}</span>
                </span>
              )}
            </h2>

            <span className="text-muted-foreground" aria-live="polite" aria-atomic="true">
              <Trans>{filteredEntries.length} entries</Trans>
            </span>
          </div>

          <div className="gap-6 grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2">
            {filteredEntries.map((entry) => (
              <CatalogEntryCard key={entry.id} data={entry} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
