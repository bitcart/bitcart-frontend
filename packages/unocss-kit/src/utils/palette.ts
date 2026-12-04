import { NESTED_COLOR_TOKEN_SUFFIXES } from "#/constants"
import type { PaletteColorToken, ThemeColorPaletteOverrides } from "#/types"

export const isNestedColorToken = (token: PaletteColorToken): boolean =>
  NESTED_COLOR_TOKEN_SUFFIXES.some((suffix) => token.endsWith(`-${suffix}`))

/**
 * Makes `primary-text` follow `primary` in a palette layer that recolors `primary` alone, so a
 * theme or tweak written against the standard Shadcn UI tokens keeps its brand text in its own hue.
 */
export const withPrimaryTextFallback = (
  palette: ThemeColorPaletteOverrides = {},
): ThemeColorPaletteOverrides =>
  palette.primary !== undefined && palette["primary-text"] === undefined
    ? { ...palette, "primary-text": palette.primary }
    : palette
