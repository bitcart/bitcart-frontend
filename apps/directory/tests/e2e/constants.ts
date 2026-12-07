import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type { PageCatalog } from "@bitcart/qa"
import { createPageRegistry } from "@bitcart/qa/e2e"
import { values } from "remeda"

import { PACKAGE_DIR_PATH } from "#tests/common"

export const E2E_DIRNAME = dirname(fileURLToPath(import.meta.url))

export const PAGE_REGISTRY = createPageRegistry({
  pagesSrcDir: join(PACKAGE_DIR_PATH, "src/pages"),
  pageFileName: "+Page.tsx",
})

export const PAGE_CATALOG: PageCatalog = values(PAGE_REGISTRY)
