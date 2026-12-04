import type { Plugin } from "@oxlint/plugins"

import {
  classFormat,
  noConflictingClasses,
  noExpressionBranching,
  noRestrictedClasses,
  noSubstitutionTemplates,
} from "./rules"

export * from "./types"

const plugin: Plugin = {
  meta: { name: "better-unocss" },

  rules: {
    "class-format": classFormat,
    "no-conflicting-classes": noConflictingClasses,
    "no-expression-branching": noExpressionBranching,
    "no-restricted-classes": noRestrictedClasses,
    "no-substitution-templates": noSubstitutionTemplates,
  },
}

export default plugin
