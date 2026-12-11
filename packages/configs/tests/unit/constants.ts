import { join } from "node:path"

import { PACKAGE_DIR_PATH } from "#tests/common"

export const OXLINT_BINARY_PATH = join(PACKAGE_DIR_PATH, "node_modules/.bin/oxlint")
