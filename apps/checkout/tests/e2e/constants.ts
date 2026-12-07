import { readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type { PageCatalog, PageRegistry } from "@bitcart/qa"
import { indexBy, prop, values } from "remeda"

import { PACKAGE_DIR_PATH } from "#tests/common"

export const E2E_DIRNAME = dirname(fileURLToPath(import.meta.url))

export const TEMPLATE_IDS = readdirSync(join(PACKAGE_DIR_PATH, "src/templates"), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

export const PAGE_REGISTRY: PageRegistry = indexBy(
  TEMPLATE_IDS.map((templateId) => ({
    path: `/preview/${templateId}`,
    name: `${templateId}-template-preview`,
  })),
  prop("path"),
)

export const PAGE_CATALOG: PageCatalog = values(PAGE_REGISTRY)

export const DEFAULT_TEST_ROUTE = `/preview/${TEMPLATE_IDS[0]}` as const
