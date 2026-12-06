import { describe, expect, test } from "vitest"

import { cn } from "./class-aggregation"

describe("cn", () => {
  test("lets a later shadow replace an elevation", () => {
    expect(cn("border elevation-1", "shadow-2xl")).toBe("border shadow-2xl")
  })

  test("lets a later elevation replace a shadow", () => {
    expect(cn("shadow-sm", "elevation-none")).toBe("elevation-none")
  })

  test("keeps an earlier transition and its duration when an elevation follows", () => {
    expect(cn("transition-all duration-200", "elevation-3")).toBe(
      "transition-all duration-200 elevation-3",
    )
  })

  test("keeps an elevation when a later transition and duration follow it", () => {
    expect(cn("elevation-2", "transition-colors duration-500")).toBe(
      "elevation-2 transition-colors duration-500",
    )
  })

  test("lets a later elevation-none replace an elevation", () => {
    expect(cn("elevation-2", "elevation-none")).toBe("elevation-none")
  })
})
