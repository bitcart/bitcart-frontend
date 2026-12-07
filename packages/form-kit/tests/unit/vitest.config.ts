import { linguiMacrosPlugin } from "@bitcart/configs/supplementary/lingui-macros"
import { getConfig } from "@lingui/conf"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

import { PACKAGE_DIR_PATH } from "#tests/common"

export default defineConfig({
  root: PACKAGE_DIR_PATH,

  resolve: {
    tsconfigPaths: true,
  },

  //* Compiled as this package's build compiles it. Lingui macros must expand first: React
  //* Compiler also runs in Vite's "pre" stage and would otherwise hoist JSX out of `<Trans>`.
  plugins: [
    { ...linguiMacrosPlugin(getConfig({ cwd: PACKAGE_DIR_PATH })), enforce: "pre" },
    react({ compiler: true }),
  ],

  test: {
    name: "@bitcart/form-kit",
    environment: "jsdom",
    restoreMocks: true,
    setupFiles: "./tests/unit/vitest.setup.ts",
  },
})
