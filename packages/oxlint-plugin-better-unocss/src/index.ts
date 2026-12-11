import type { Plugin } from "@oxlint/plugins"

import {
  classFormat,
  noConflictingClasses,
  noExpressionBranching,
  noRestrictedClasses,
} from "./rules"

export * from "./types"

const plugin: Plugin = {
  meta: { name: "better-unocss" },

  rules: {
    "class-format": classFormat,
    "no-conflicting-classes": noConflictingClasses,
    "no-expression-branching": noExpressionBranching,
    "no-restricted-classes": noRestrictedClasses,
  },
}

export default plugin
