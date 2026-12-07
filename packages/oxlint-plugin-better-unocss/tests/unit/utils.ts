import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"

import {
  DEFAULT_CLASS_AGGREGATION_UTILS,
  DEFAULT_CLASS_AGGREGATOR_FN,
} from "#package/src/constants"
import type { ClassFormatOptions, ClassStringSelection } from "#package/src/types"

/**
 * Returns the options set for `rule` by the shared config, `unocssOxlintConfig`.
 */
const getSharedRuleOptions = <Options extends object>(rule: string): Partial<Options> => {
  const entry = unocssOxlintConfig.rules?.[rule]
  const options: unknown = Array.isArray(entry) ? entry[1] : undefined

  return typeof options === "object" && options !== null ? (options as Partial<Options>) : {}
}

/**
 * Returns the first class aggregation utility of the selection set for `rule` by the shared
 * config, along with a declaration of it for fixtures calling it.
 */
export const getSharedAggregationUtil = (rule: string): { name: string; declaration: string } => {
  const { classAggregationUtils = DEFAULT_CLASS_AGGREGATION_UTILS } =
    getSharedRuleOptions<ClassStringSelection>(rule)

  const [name] = classAggregationUtils

  if (name !== undefined) {
    return { name, declaration: `declare function ${name}(...inputs: unknown[]): string` }
  } else throw new Error(`The shared config sets no class aggregation utility for ${rule}`)
}

/**
 * Returns the class aggregator function set for `class-format` by the shared config, along with
 * the import of it added by the rule.
 */
export const getSharedAggregatorFn = (): { name: string; module: string; importText: string } => {
  const { classAggregatorFn = DEFAULT_CLASS_AGGREGATOR_FN } =
    getSharedRuleOptions<ClassFormatOptions>("better-unocss/class-format")

  const { import: name, from: module } = classAggregatorFn

  return { name, module, importText: `import { ${name} } from "${module}"` }
}
