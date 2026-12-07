import { join } from "node:path"
import { fileURLToPath } from "node:url"

export const PACKAGE_DIR_PATH = fileURLToPath(new URL("../..", import.meta.url))
export const REPO_DIR_PATH = join(PACKAGE_DIR_PATH, "../..")
