import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { beforeAll, describe, expect, it } from "vitest"

import { type FixtureRun, lint } from "#tests/unit"

const DIRECTIVE = "oxlint-disable-next-line better-unocss/no-conflicting-classes -- overridden"

const CONFLICTING_CLASSES =
  "px-4 py-16 flex items-center justify-center min-h-dvh text-muted-foreground font-medium " +
  "hover:text-primary-text hover:text-muted-foreground"

describe("better-unocss/no-conflicting-classes", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        "element.tsx": `export const Probe = () => (\n  <div>\n    {/* ${DIRECTIVE} */}\n    <span className="${CONFLICTING_CLASSES}">x</span>\n  </div>\n)\n`,
      },
      {
        rounds: 2,

        rules: {
          "better-unocss/class-format": unocssOxlintConfig.rules?.["better-unocss/class-format"],

          "better-unocss/no-conflicting-classes":
            unocssOxlintConfig.rules?.["better-unocss/no-conflicting-classes"],
        },
      },
    )
  }, 60_000)

  it("stays disabled for an element whose class string wraps onto lines of its own", () => {
    expect(run.files["element.tsx"]).toContain(`{/* ${DIRECTIVE} */}`)
    expect(run.diagnostics).toEqual([])
  })
})

describe("better-unocss/no-conflicting-classes with variant groups", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        "group.tsx": 'export const Probe = () => <div className="sm:(p-2 p-4) flex" />\n',
        "shorthand.tsx": 'export const Probe = () => <div className="w-(--size) w-4 flex" />\n',
      },
      {
        rules: {
          "better-unocss/no-conflicting-classes":
            unocssOxlintConfig.rules?.["better-unocss/no-conflicting-classes"],
        },
      },
    )
  }, 60_000)

  it("reports conflicting classes inside a group", () => {
    expect(
      run.diagnostics.filter(({ file }) => file === "group.tsx").map(({ message }) => message),
    ).toEqual(['"sm:p-4" and "sm:p-2" set the same CSS properties: "padding".'])
  })

  it("names a CSS variable shorthand as written", () => {
    expect(
      run.diagnostics.filter(({ file }) => file === "shorthand.tsx").map(({ message }) => message),
    ).toEqual(['"w-4" and "w-(--size)" set the same CSS properties: "width".'])
  })
})
