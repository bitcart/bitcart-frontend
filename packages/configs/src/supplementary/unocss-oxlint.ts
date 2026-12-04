import { defineConfig, type OxlintConfig } from "oxlint"
import { theme } from "unocss/preset-wind4"

/**
 * Matches a shade from UnoCSS's Wind4 preset's built-in palette, such as `red-500`,
 * excluding the `black` and `white` singletons.
 */
const NAMED_RAW_COLOR_PATTERN = String.raw`(?:${Object.entries(theme.colors)
  .filter(([, value]) => typeof value === "object")
  .map(([name]) => name)
  .join("|")})-\d{2,3}\b`

const ARBITRARY_RAW_COLOR_PATTERN = String.raw`#[\da-fA-F]{3,8}|(?:rgba?|hsla?|oklch|oklab|color)\(|(?:[_\[(,]|color-|--color-)${
  NAMED_RAW_COLOR_PATTERN
}`

/**
 * Matches a color utility, with or without variants, naming a raw palette shade, or an arbitrary
 * value embedding a raw color, such as `bg-emerald-500`, `dark:text-red-400` or `border-[#ff0000]`.
 */
const RAW_COLOR_CLASS_PATTERN = String.raw`^(?:\S*:)?!?-?[a-z]+(?:-[a-z]+)*-(?:${
  NAMED_RAW_COLOR_PATTERN
}|\[.*(?:${ARBITRARY_RAW_COLOR_PATTERN})).*$`

const RAW_COLOR_RESTRICTION = {
  pattern: RAW_COLOR_CLASS_PATTERN,

  message:
    '"$0" bypasses the theme: style colors with theme tokens (`bg-primary`, ' +
    "`text-muted-foreground`, …) so themes and dark mode apply.",
}

/**
 * Matches a text color utility, with or without variants, naming one of the Wind4 preset's fixed
 * colors, such as `text-white` or `dark:text-black/80`. Backgrounds keep them: a backdrop or a
 * surface behind a QR code looks the same in every theme, while the surface under text changes.
 */
const FIXED_COLOR_TEXT_PATTERN = String.raw`^(?:\S*:)?!?text-(?:${Object.entries(theme.colors)
  .filter(([, value]) => typeof value === "string")
  .map(([name]) => name)
  .join("|")})(?:\/\S+)?!?$`

const FIXED_COLOR_TEXT_RESTRICTION = {
  pattern: FIXED_COLOR_TEXT_PATTERN,

  message:
    '"$0" keeps one text color on every surface: style text with theme tokens ' +
    "(`text-foreground`, `text-primary-foreground`, …) so it stays readable in every theme.",
}

const PRIMARY_TEXT_RESTRICTION = {
  pattern: String.raw`^(?:\S*:)?!?text-primary(?:\/\d+)?$`,

  message:
    '"$0" colors text with the `primary` fill, which is too dark to read on dark surfaces: use ' +
    "`text-primary-text`. Keep `text-primary` for text on a `primary-foreground` fill only.",
}

const CLASS_STRING_SELECTION = {
  classAggregationUtils: ["cn"],
}

export const DEFAULT_CLASS_FORMAT_OPTIONS = {
  ...CLASS_STRING_SELECTION,
  printWidth: 100,
}

export const unocssOxlintConfig: OxlintConfig = defineConfig({
  jsPlugins: ["@bitcart/oxlint-plugin-better-unocss"],

  rules: {
    "better-unocss/class-format": [
      "error",

      {
        ...DEFAULT_CLASS_FORMAT_OPTIONS,
        classAggregatorFn: { import: "cn", from: "@bitcart/ui-kit/utils" },
      },
    ],

    "better-unocss/no-conflicting-classes": ["error", CLASS_STRING_SELECTION],
    "better-unocss/no-expression-branching": ["error", CLASS_STRING_SELECTION],

    "better-unocss/no-restricted-classes": [
      "error",
      {
        ...CLASS_STRING_SELECTION,
        restrict: [RAW_COLOR_RESTRICTION, FIXED_COLOR_TEXT_RESTRICTION, PRIMARY_TEXT_RESTRICTION],
      },
    ],

    "better-unocss/no-substitution-templates": ["error", CLASS_STRING_SELECTION],
  },
})
