import { describe, expect, it } from "vitest"

import { getClassUtilityProposal } from "./messages"

describe("getClassUtilityProposal", () => {
  it("lists every class aggregation utility of the selection before the variants", () => {
    expect(getClassUtilityProposal({ classAggregationUtils: ["clsx", "classnames"] })).toBe(
      "Use `clsx()`, `classnames()`, or variant branching via Class Variance Authority instead.",
    )
  })
})
