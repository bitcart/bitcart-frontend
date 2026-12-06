import type { ClassName } from "@bitcart/core/types"
import type { CSSEntry, PresetWind4Theme, RuleContext, RuleMeta } from "unocss"

type ShortcutValue = ClassName | Record<string, string | number | undefined> | CSSEntry[]

type StaticShortcutMap = Record<string, ClassName | ShortcutValue[]>

type StaticShortcut = [string, ClassName | ShortcutValue[], RuleMeta?]

type DynamicShortcut = [
  RegExp,
  (
    match: RegExpMatchArray,
    context: Readonly<RuleContext<PresetWind4Theme>>,
  ) => ClassName | ShortcutValue[] | undefined,
  RuleMeta?,
]

//! This type definition and all its dependencies must always be located alongside `SHORTCUTS`.
type Shortcuts = StaticShortcutMap | (StaticShortcut | DynamicShortcut | StaticShortcutMap)[]

export const SHORTCUTS: Shortcuts = {
  "elevation-none": "shadow-none",
  "elevation-1": "shadow-sm transition-shadow duration-200 active:shadow-sm hover:shadow-md",
  "elevation-2": "shadow-md transition-shadow duration-200 active:shadow-md hover:shadow-lg",
  "elevation-3": "shadow-lg transition-shadow duration-200 active:shadow-lg hover:shadow-xl",
  "elevation-4": "shadow-xl transition-shadow duration-200 active:shadow-xl hover:shadow-2xl",
  glassy: "bg-background/50 backdrop-blur-12",
}
