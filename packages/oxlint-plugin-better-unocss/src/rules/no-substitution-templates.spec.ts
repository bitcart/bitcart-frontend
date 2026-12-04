import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { beforeAll, describe, expect, it } from "vitest"

import { type FixtureRun, getSharedAggregationUtil, lint } from "#tests/unit"

const { name: UTIL, declaration: UTIL_DECLARATION } = getSharedAggregationUtil(
  "better-unocss/no-substitution-templates",
)

const PROBE = `${UTIL_DECLARATION}

export const Probe = ({ size }: { size: string }) => (
  <div className={\`p-\${size} m-1\`} title={\`Size \${size}\`}>
    <span className={${UTIL}(\`gap-\${size} m-\${size}\`, "p-1")} />
  </div>
)
`

describe("better-unocss/no-substitution-templates", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      { "probe.tsx": PROBE },
      {
        rules: {
          "better-unocss/no-substitution-templates":
            unocssOxlintConfig.rules?.["better-unocss/no-substitution-templates"],
        },
      },
    )
  }, 60_000)

  it("reports every substitution of a class template literal, and nothing else", () => {
    expect(run.diagnostics.map(({ line }) => line)).toEqual([4, 5, 5])
  })

  it("proposes the configured class aggregation utility or variants, without a fix", () => {
    expect(run.files["probe.tsx"]).toBe(PROBE)

    expect(run.diagnostics[0]?.message).toBe(
      `\`\${}\` substitutes a value into a class template literal. Use \`${UTIL}()\` or variant ` +
        "branching via Class Variance Authority instead.",
    )
  })
})
