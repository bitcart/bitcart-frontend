import { DEFAULT_CLASS_AGGREGATION_UTILS } from "#/constants"
import type { ClassStringSelection } from "#/types"

/**
 * Returns the alternative proposed by the rules banning dynamic class values, naming the class
 * aggregation utilities of `selection`.
 */
export const getClassUtilityProposal = ({
  classAggregationUtils = DEFAULT_CLASS_AGGREGATION_UTILS,
}: ClassStringSelection): string => {
  const alternatives = new Intl.ListFormat("en", { type: "disjunction" }).format([
    ...classAggregationUtils.map((name) => `\`${name}()\``),
    "variant branching via Class Variance Authority",
  ])

  return `Use ${alternatives} instead.`
}
