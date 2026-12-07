import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

import { PACKAGE_DIR_PATH } from "#tests/common"

export default defineConfig({
  root: PACKAGE_DIR_PATH,

  resolve: {
    tsconfigPaths: true,
  },

  //* Compiled as this package's build compiles it.
  plugins: [react({ compiler: true })],

  test: {
    name: "@bitcart/hooks",
    environment: "jsdom",
    restoreMocks: true,
    setupFiles: "./tests/unit/vitest.setup.ts",
  },
})
