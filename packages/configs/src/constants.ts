import type { ImportRestrictionPattern } from "./types"

export const IMPORT_RESTRICTION_OXLINT_RULE_NAME = "no-restricted-imports"

export const DEEP_PARENT_IMPORT_RESTRICTION_PATTERN: ImportRestrictionPattern = {
  regex: String.raw`^(?:\./)?\.\./\.\./`,
  message: "Avoid relative parent imports deeper than one level. Use path aliases instead.",
}

export const ROOT_PARENT_IMPORT_RESTRICTION_PATTERN: ImportRestrictionPattern = {
  regex: String.raw`^(?:\./)?\.\./`,

  message:
    "Relative imports from top-level directories must not reach the package root. For root-level modules, use the `#package/*` pattern.",
}

export const SRC_IMPORT_RESTRICTION_PATTERN: ImportRestrictionPattern = {
  regex: "^#/",

  message:
    "The `#/` path alias must only be used in source code. For source code imports from outside `src/`, use the `#package/src/*` pattern.",
}

export const PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN: ImportRestrictionPattern = {
  regex: "^#package/src(?:/|$)",

  message:
    "The `#package/src/*` pattern must only be used outside source code. For source code imports from within `src/`, use the `#/` path alias.",
}

export const TESTS_IMPORT_RESTRICTION_PATTERN: ImportRestrictionPattern = {
  regex: "^#tests/",

  message:
    "The `#tests/` path alias must only be used outside source code, except for `#tests/common` and `#tests/unit` imports in unit test modules.",
}

export const UNIT_TESTS_IMPORT_RESTRICTION_PATTERN: ImportRestrictionPattern = {
  //* Gitignore-style negation stands in for regex look-ahead, unsupported in Oxlint. Backslashes
  //* make each leading `#` a literal character instead of a gitignore comment marker.
  group: ["\\#tests/**", "!\\#tests/common", "!\\#tests/unit"],

  message:
    "Unit test modules in `src/` must only import `#tests/common` and `#tests/unit` through the `#tests/` path alias.",
}
