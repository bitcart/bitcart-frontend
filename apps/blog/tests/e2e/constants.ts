import { join } from "node:path"
import { fileURLToPath } from "node:url"

import type { PageCatalog } from "@bitcart/qa"

import { getSitePages, readPostFiles } from "#package/src/common/content/files.ts"
import { PACKAGE_DIR_PATH } from "#tests/common"

export const E2E_DIRNAME = fileURLToPath(new URL(".", import.meta.url))

export const OUTPUT_DIR = join(PACKAGE_DIR_PATH, ".output/public")

export const SITE_PAGES = getSitePages(readPostFiles(join(PACKAGE_DIR_PATH, "content/posts")))

export const PAGE_CATALOG: PageCatalog = SITE_PAGES.map(({ path }) => ({ path, name: path }))

export const SAMPLE_POST = {
  path: "/bitcartcc-version-0610-is-out",
  title: "BitcartCC Version 0.6.1.0 is out!",
  coverFileName: "cover.png",

  //* Appears only in the post's body, not in its title or description.
  bodyOnlyTerm: "libseccomp2",
}

export const EMPTY_CATEGORY_PATHS = ["/category/guides", "/category/stories"]
