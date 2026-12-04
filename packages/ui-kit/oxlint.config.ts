import { baseOxlintConfig } from "@bitcart/configs/base/oxlint"
import { reactOxlintConfig } from "@bitcart/configs/by-view-layer/react-oxlint"
import {
  DEFAULT_CLASS_FORMAT_OPTIONS,
  unocssOxlintConfig,
} from "@bitcart/configs/supplementary/unocss-oxlint"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [baseOxlintConfig, reactOxlintConfig, unocssOxlintConfig],

  rules: {
    "better-unocss/class-format": [
      "error",
      { ...DEFAULT_CLASS_FORMAT_OPTIONS, classAggregatorFn: { import: "cn", from: "@/utils" } },
    ],
  },
})
