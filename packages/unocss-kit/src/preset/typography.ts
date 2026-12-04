import type { TypographyOptions } from "unocss/preset-typography"
import type { WebFontsOptions } from "unocss/preset-web-fonts"

import type { PaletteColorToken } from "#/types"
import { paletteColorVariableToOklchNotation } from "#/utils"

import { GEIST_MONO_PREFLIGHT, INTER_SUBSETS_PREFLIGHT } from "./preflights"
import type { PresetBitcartFontOptions, PresetBitcartPreflight } from "./types"

const proseColor = (token: PaletteColorToken): [string, string] => {
  const color = paletteColorVariableToOklchNotation(token)

  //* Theme tokens are identical for `light` and `dark` variants.
  return [color, color]
}

export const getPresetTypographyConfig = (): TypographyOptions => ({
  colorScheme: {
    body: proseColor("foreground"),
    headings: proseColor("foreground"),
    lead: proseColor("muted-foreground"),
    links: proseColor("primary-text"),
    bold: proseColor("foreground"),
    counters: proseColor("muted-foreground"),
    bullets: proseColor("muted-foreground"),
    hr: proseColor("border"),
    quotes: proseColor("foreground"),
    "quote-borders": proseColor("border"),
    captions: proseColor("muted-foreground"),
    kbd: proseColor("foreground"),
    code: proseColor("foreground"),
    "pre-code": proseColor("foreground"),
    "pre-bg": proseColor("muted"),
    "th-borders": proseColor("border"),
    "td-borders": proseColor("border"),
  },

  cssExtend: {
    code: {
      "background-color": paletteColorVariableToOklchNotation("muted"),
      "border-radius": "0.25rem",
      padding: "0.125em 0.375em",
      "font-size": "0.875em",
      "font-weight": "500",
    },

    "code::before": { content: "none" },
    "code::after": { content: "none" },
  },
})

export const getPresetWebFontsConfig = ({
  sans,
  mono,
}: PresetBitcartFontOptions): WebFontsOptions => ({
  provider: "none",

  fonts: {
    sans: [
      ...(sans === "inter" ? [{ name: "InterVariable" }, { name: "Inter Fallback" }] : []),
      { name: "sans-serif" },
    ],

    mono: mono === "geist-mono" ? [{ name: "Geist Mono Variable" }] : [],
  },
})

export const getFontPreflights = ({
  sans,
  mono,
}: PresetBitcartFontOptions): PresetBitcartPreflight[] => [
  ...(sans === "inter" ? [INTER_SUBSETS_PREFLIGHT] : []),
  ...(mono === "geist-mono" ? [GEIST_MONO_PREFLIGHT] : []),
]
