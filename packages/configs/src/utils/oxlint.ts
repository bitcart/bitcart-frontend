import { IMPORT_RESTRICTION_OXLINT_RULE_NAME } from "@bitcart/configs/constants"

import type { ImportRestrictionPattern } from "../types"

export const toImportRestrictionOxlintRule = (
  ...patterns: ImportRestrictionPattern[]
): {
  [IMPORT_RESTRICTION_OXLINT_RULE_NAME]: ["warn", { patterns: ImportRestrictionPattern[] }]
} => ({ [IMPORT_RESTRICTION_OXLINT_RULE_NAME]: ["warn", { patterns }] })
