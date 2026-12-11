import {
  DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
  ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  SRC_IMPORT_RESTRICTION_PATTERN,
  TESTS_IMPORT_RESTRICTION_PATTERN,
  UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
} from "@bitcart/configs/constants"
import { toImportRestrictionOxlintRule } from "@bitcart/configs/utils/oxlint"
import { defineConfig } from "oxlint"

export const baseOxlintConfig = defineConfig({
  plugins: ["eslint", "typescript", "oxc", "import", "promise", "unicorn"],

  options: {
    typeAware: true,
    denyWarnings: true,
    reportUnusedDisableDirectives: "error",
  },

  jsPlugins: [{ name: "stylistic-js", specifier: "@stylistic/eslint-plugin" }],

  env: {
    "shared-node-browser": true,
  },

  rules: {
    "stylistic-js/lines-around-comment": [
      "error",

      {
        allowArrayStart: true,
        allowBlockStart: true,
        allowClassStart: true,
        allowEnumStart: true,
        allowInterfaceStart: true,
        allowModuleStart: true,
        allowObjectStart: true,
        allowTypeStart: true,
        beforeBlockComment: true,
        beforeLineComment: true,

        /**
         * Enforcing blank lines only before comments that start with a Better Comments highlight
         * modifier, leaving other types of comments ignored. Make sure to keep this pattern
         * in sync with `better-comments.tags` in workspace VSCode settings.
         */
        ignorePattern: String.raw`^\s*(?![!?*/#]|[Tt][Oo][Dd][Oo]\b).`,
      },
    ],

    "stylistic-js/padding-line-between-statements": [
      "error",
      { blankLine: "always", prev: "*", next: "multiline-const" },
      { blankLine: "always", prev: "multiline-const", next: "*" },
      { blankLine: "always", prev: "*", next: "multiline-let" },
      { blankLine: "always", prev: "multiline-let", next: "*" },
      { blankLine: "always", prev: "*", next: "multiline-export" },
      { blankLine: "always", prev: "multiline-export", next: "*" },
      { blankLine: "always", prev: "*", next: "multiline-block-like" },
      { blankLine: "always", prev: "multiline-block-like", next: "*" },
      { blankLine: "always", prev: "*", next: "multiline-expression" },
      { blankLine: "always", prev: "multiline-expression", next: "*" },
      { blankLine: "always", prev: "*", next: "return" },
    ],

    "getter-return": "error",
    "import/default": "error",
    "import/export": "error",
    "import/named": "error",
    "import/namespace": "error",
    "import/no-duplicates": ["error", { preferInline: true }],
    "import/no-named-as-default": "error",
    "import/no-named-as-default-member": "error",
    "no-array-constructor": "error",
    "no-case-declarations": "error",
    "no-empty": "error",
    "no-empty-function": "error",
    "no-empty-object-type": "off",
    "no-fallthrough": "error",
    "no-nested-ternary": "error",
    "no-prototype-builtins": "error",
    "no-regex-spaces": "error",
    "no-shadow": "error",
    "no-var": "error",
    "prefer-promise-reject-errors": "error",
    "typescript/no-floating-promises": "error",
    "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
    "typescript/only-throw-error": "error",
    "typescript/prefer-promise-reject-errors": "error",
    "typescript/require-await": "error",

    "unicorn/import-style": [
      "error",
      { extendDefaultStyles: false, styles: { zod: { named: true } } },
    ],

    ...toImportRestrictionOxlintRule(
      DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
      SRC_IMPORT_RESTRICTION_PATTERN,
    ),
  },

  //! Keep overrides ordered from broader to narrower globs, each with an exhaustive `rules` entry.
  overrides: [
    {
      files: ["*/*"],

      rules: toImportRestrictionOxlintRule(
        ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
        SRC_IMPORT_RESTRICTION_PATTERN,
      ),
    },

    {
      files: ["src/**"],

      rules: toImportRestrictionOxlintRule(
        DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
        PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
        TESTS_IMPORT_RESTRICTION_PATTERN,
      ),
    },

    {
      files: ["src/*"],

      rules: toImportRestrictionOxlintRule(
        ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
        PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
        TESTS_IMPORT_RESTRICTION_PATTERN,
      ),
    },

    {
      files: ["src/**/*.{spec,test}.{ts,tsx}"],

      rules: toImportRestrictionOxlintRule(
        DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
        PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
        UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
      ),
    },

    {
      files: ["src/*.{spec,test}.{ts,tsx}"],

      rules: toImportRestrictionOxlintRule(
        ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
        PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
        UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
      ),
    },
  ],
})
