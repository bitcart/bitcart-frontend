import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { beforeAll, describe, expect, it } from "vitest"

import { type FixtureRun, getSharedAggregationUtil, lint } from "#tests/unit"

const { name: UTIL, declaration: UTIL_DECLARATION } = getSharedAggregationUtil(
  "better-unocss/no-expression-branching",
)

const PROBE = `import { cva } from "class-variance-authority"
${UTIL_DECLARATION}

export const Probe = ({ a, b, c }: { a: boolean; b: boolean; c?: string }) => (
  <div className={a ? "p-1" : "p-2"} data-state={a ? "open" : "closed"}>
    <span className={${UTIL}("p-1", a && "m-1", [b || "m-2"], { "p-3": a && b })} />
    <span className={\`p-1 \${a ? "m-1" : "m-2"}\`} classNames={{ root: b && "m-3" }} />
    <span className={c ?? (a ? "m-1" : "m-2")} linkClassName={c ?? "m-4"} />
    <span className={${UTIL}({ [a ? "m-5" : "m-6"]: b })} />
  </div>
)

export const variants = cva(a ? "p-1" : "p-2", {
  variants: { size: { sm: b && "h-8" } },
  compoundVariants: [{ size: a && "sm", class: "p-2" }],
  defaultVariants: { size: a ? "sm" : undefined },
})

export const PANEL_CLASS_NAME: ClassName = a || "p-4"

export const choices = (a: boolean, b: boolean) => [
  ${UTIL}("p-1", a ? "m-1" : \`m-2\`, [b ? "m-3" : "m-4"]),
  ${UTIL}(a ? "m-1" : b ? "m-2" : "m-3"),
  ${UTIL}(a ? "m-1" : undefined, a ? variants() : "m-2"),
]
`

describe("better-unocss/no-expression-branching", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      { "probe.tsx": PROBE },
      {
        rules: {
          "better-unocss/no-expression-branching":
            unocssOxlintConfig.rules?.["better-unocss/no-expression-branching"],
        },
      },
    )
  }, 60_000)

  it("reports every branching class value but a choice between two class strings", () => {
    const reports = run.diagnostics.map(({ line, message }) => `${line} ${message.split(" ")[0]}`)

    expect(reports.toSorted()).toEqual(
      [
        "5 `?:`",
        "6 `&&`",
        "6 `||`",
        "7 `?:`",
        "7 `&&`",
        "8 `?:`",
        "9 `?:`",
        "14 `&&`",
        "19 `||`",
        "23 `?:`",
        "24 `?:`",
        "24 `?:`",
      ].toSorted(),
    )
  })

  it("proposes the configured class aggregation utility or variants, without a fix", () => {
    expect(run.files["probe.tsx"]).toBe(PROBE)

    expect(run.diagnostics[0]?.message.split(" ").slice(1).join(" ")).toBe(
      `branches a class value. Use \`${UTIL}()\` or variant branching via Class Variance ` +
        "Authority instead.",
    )
  })
})
