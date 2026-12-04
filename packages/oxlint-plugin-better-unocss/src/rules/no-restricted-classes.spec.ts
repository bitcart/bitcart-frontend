import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { beforeAll, describe, expect, it } from "vitest"

import { type FixtureRun, getSharedAggregationUtil, getSharedAggregatorFn, lint } from "#tests/unit"

const { name: UTIL, declaration: UTIL_DECLARATION } = getSharedAggregationUtil(
  "better-unocss/no-restricted-classes",
)

const { name: AGGREGATOR_FN, importText: AGGREGATOR_FN_IMPORT } = getSharedAggregatorFn()

const DIRECTIVE = "oxlint-disable-next-line better-unocss/no-restricted-classes -- brand color"

const BRAND_CLASSES =
  "px-4 py-16 flex items-center justify-center min-h-dvh text-muted-foreground font-medium " +
  "hover:fill-[#F59E0B]"

const ARGUMENT_PROBE = `${UTIL_DECLARATION}

export const Probe = ({ active }: { active: boolean }) => (
  <span
    className={${UTIL}(
      "px-4 py-2",
      // ${DIRECTIVE}
      "bg-[#F59E0B]",
      active && "text-[#F59E0B]",
    )}
  >
    x
  </span>
)
`

describe("better-unocss/no-restricted-classes", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        "element.tsx": `export const Probe = () => (\n  <div>\n    {/* ${DIRECTIVE} */}\n    <span className="${BRAND_CLASSES}">x</span>\n  </div>\n)\n`,
        "constant.ts": `// ${DIRECTIVE}\nexport const BRAND_CLASS_NAME: ClassName = "${BRAND_CLASSES}"\n`,
        "argument.tsx": ARGUMENT_PROBE,
      },
      {
        rounds: 2,

        rules: {
          "better-unocss/class-format": unocssOxlintConfig.rules?.["better-unocss/class-format"],

          "better-unocss/no-restricted-classes":
            unocssOxlintConfig.rules?.["better-unocss/no-restricted-classes"],
        },
      },
    )
  }, 60_000)

  it("stays disabled for an element whose class string wraps onto lines of its own", () => {
    expect(run.files["element.tsx"]).toBe(`${AGGREGATOR_FN_IMPORT}

export const Probe = () => (
  <div>
    {/* ${DIRECTIVE} */}
    <span
      className={${AGGREGATOR_FN}(\`
        text-muted-foreground font-medium px-4 py-16 flex items-center justify-center min-h-dvh
        hover:fill-[#F59E0B]
      \`)}
    >
      x
    </span>
  </div>
)
`)
  })

  it("stays disabled for a constant whose class string wraps onto lines of its own", () => {
    expect(run.files["constant.ts"]).toBe(`// ${DIRECTIVE}
export const BRAND_CLASS_NAME: ClassName = \`
  text-muted-foreground font-medium px-4 py-16 flex items-center justify-center min-h-dvh
  hover:fill-[#F59E0B]
\`
`)
  })

  it("keeps a comment above an argument of a class aggregation utility in effect", () => {
    expect(run.files["argument.tsx"]).toBe(ARGUMENT_PROBE)
  })

  it("reports only the class left without a comment, on the line of that class", () => {
    expect(run.diagnostics.map(({ file, line }) => ({ file, line }))).toEqual([
      { file: "argument.tsx", line: 9 },
    ])
  })
})

const SELECTION_PROBE = `import { cva } from "class-variance-authority"
${UTIL_DECLARATION}

export const toggle = (a: boolean) => ${UTIL}("p-1", { hidden: a, [\`sm\`]: !a, [sm]: a })

export const variants = cva("p-1", {
  variants: { sm: { hidden: "hidden" } },
  compoundVariants: [{ sm: "hidden", class: "hidden" }],
  defaultVariants: { sm: "hidden" },
})
`

describe("better-unocss/no-restricted-classes selection", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      { "selection.ts": SELECTION_PROBE },
      {
        rules: {
          "better-unocss/no-restricted-classes": [
            "error",
            {
              classAggregationUtils: [UTIL],
              restrict: [{ pattern: "^(?:hidden|sm)$", message: "$0" }],
            },
          ],
        },
      },
    )
  }, 60_000)

  it("reads quoted, unquoted and literal computed keys of class utility objects as classes", () => {
    expect(run.diagnostics.map(({ line, message }) => `${line} ${message}`)).toEqual([
      "4 hidden",
      "4 sm",
      "7 hidden",
      "8 hidden",
    ])
  })
})

describe("better-unocss/no-restricted-classes with variant groups", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        "group.tsx": 'export const Probe = () => <div className="hover:(text-white p-1) flex" />\n',
      },
      {
        rules: {
          "better-unocss/no-restricted-classes":
            unocssOxlintConfig.rules?.["better-unocss/no-restricted-classes"],
        },
      },
    )
  }, 60_000)

  it("reports a restricted class inside a group", () => {
    expect(run.diagnostics.map(({ message }) => message)).toEqual([
      expect.stringMatching(/^"hover:text-white" keeps one text color/),
    ])
  })
})
