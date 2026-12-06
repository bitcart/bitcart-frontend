import { baseOxlintConfig } from "@bitcart/configs/base/oxlint"
import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [baseOxlintConfig, unocssOxlintConfig],
})
