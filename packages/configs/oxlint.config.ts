import { defineConfig } from "oxlint"

import { baseOxlintConfig } from "./src/base/oxlint.ts"

export default defineConfig({
  extends: [baseOxlintConfig],
})
