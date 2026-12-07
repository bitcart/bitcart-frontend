import { defineConfig } from "vitest/config"

import { PACKAGE_DIR_PATH } from "#tests/common"

export default defineConfig({
  root: PACKAGE_DIR_PATH,

  resolve: {
    tsconfigPaths: true,
  },

  test: {
    name: "@bitcart/core",
    environment: "jsdom",
    restoreMocks: true,
    setupFiles: "./tests/unit/vitest.setup.ts",
  },
})
