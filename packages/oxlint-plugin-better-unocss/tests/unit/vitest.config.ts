import { defineConfig } from "vitest/config"

import { PACKAGE_DIR_PATH } from "#tests/common"

export default defineConfig({
  root: PACKAGE_DIR_PATH,

  test: {
    name: "@bitcart/oxlint-plugin-better-unocss",
  },
})
