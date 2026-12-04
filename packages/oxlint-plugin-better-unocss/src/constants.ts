import type { ClassAggregatorFn } from "./types"

export const CLASS_STRING_SELECTION_SCHEMA = {
  classAggregationUtils: { type: "array", items: { type: "string" } },
  classVarianceUtils: { type: "array", items: { type: "string" } },
  classType: { type: "string" },
} as const

export const DEFAULT_CLASS_AGGREGATION_UTILS: string[] = ["clsx", "classnames"]
export const DEFAULT_CLASS_VARIANCE_UTILS: string[] = ["cva"]
export const DEFAULT_CLASS_TYPE = "ClassName"
export const DEFAULT_CLASS_AGGREGATOR_FN: ClassAggregatorFn = { import: "clsx", from: "clsx" }

/**
 * Words marking a JSX attribute as taking classes when its name holds one of them as a separate
 * word, in any letter case: `class`, `className`, `classNames`, `classes` or `linkClassName`.
 */
export const CLASS_ATTRIBUTE_WORDS: string[] = ["class", "classes", "classname", "classnames"]
