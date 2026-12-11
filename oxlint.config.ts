import { baseOxlintConfig } from "@bitcart/configs/base/oxlint"
import { DEEP_PARENT_IMPORT_RESTRICTION_PATTERN } from "@bitcart/configs/constants"
import { toImportRestrictionOxlintRule } from "@bitcart/configs/utils/oxlint"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [baseOxlintConfig],

  overrides: [
    {
      files: ["**"],
      rules: toImportRestrictionOxlintRule(DEEP_PARENT_IMPORT_RESTRICTION_PATTERN),
    },
  ],
})
