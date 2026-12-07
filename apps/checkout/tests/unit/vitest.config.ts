import { toViteEnvConfig } from "@bitcart/core/env"
import { lingui } from "@lingui/vite-plugin"
import { createEnv } from "@t3-oss/env-core"
import viteReact from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

import { envConfig } from "#package/env.config.ts"
import { PACKAGE_DIR_PATH } from "#tests/common"

//* The schemas' defaults, not `node-env.ts`: a developer's `.env` files must not change the results.
const DEFAULT_ENV = createEnv({
  clientPrefix: "BITCART_",
  client: envConfig.clientEnvSchemas,
  shared: envConfig.sharedEnvSchemas,
  runtimeEnv: {},
})

export default defineConfig({
  root: PACKAGE_DIR_PATH,
  define: toViteEnvConfig(envConfig, DEFAULT_ENV),

  resolve: {
    tsconfigPaths: true,
  },

  //* Compiles Lingui macros and React Compiler as the app does, macros first. Vitest runs from the
  //* workspace root, so the Lingui config is looked up from the app's directory.
  plugins: [
    //* Resolves `.po` imports to empty catalogs: they are generated and gitignored, so tests can't
    //* rely on them existing. Macros keep their source messages under test.
    {
      name: "empty-lingui-catalogs",
      enforce: "pre",

      //! The id must not end in `.po`, or the Lingui plugin below tries to compile it from disk.
      resolveId: (source) =>
        source.endsWith(".po") ? `\0empty-catalog:${source.slice(0, -".po".length)}` : null,

      load: (id) => (id.startsWith("\0empty-catalog:") ? "export const messages = {}" : null),
    },

    lingui({ cwd: PACKAGE_DIR_PATH, macroTransform: true }),
    viteReact({ compiler: true }),
  ],

  test: {
    name: "@bitcart/checkout",
    include: ["src/**/*.spec.{ts,tsx}"],
    environment: "jsdom",
    restoreMocks: true,
    setupFiles: "./tests/unit/vitest.setup.ts",
  },
})
