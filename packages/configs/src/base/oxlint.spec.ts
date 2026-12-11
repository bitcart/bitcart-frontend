import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import { beforeAll, expect, it } from "vitest"

import { OXLINT_BINARY_PATH, type OxlintReport } from "#tests/unit"

import {
  DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  IMPORT_RESTRICTION_OXLINT_RULE_NAME,
  PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
  ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  SRC_IMPORT_RESTRICTION_PATTERN,
  TESTS_IMPORT_RESTRICTION_PATTERN,
  UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
} from "../constants"
import type { ImportRestrictionPattern } from "../types"
import { baseOxlintConfig } from "./oxlint"

type ImportCase = {
  location: string
  specifier: string
  pattern?: ImportRestrictionPattern
}

const IMPORT_CASES: ImportCase[] = [
  { location: "*.ts", specifier: "#/env", pattern: SRC_IMPORT_RESTRICTION_PATTERN },
  { location: "*.ts", specifier: "#package/src/env" },
  { location: "*.ts", specifier: "#tests/e2e/constants" },
  { location: "*.ts", specifier: "../../outside", pattern: DEEP_PARENT_IMPORT_RESTRICTION_PATTERN },
  { location: "tests/*.ts", specifier: "#/env", pattern: SRC_IMPORT_RESTRICTION_PATTERN },
  { location: "tests/*.ts", specifier: "#package/src/env" },
  { location: "tests/*.ts", specifier: "#tests/e2e/constants" },

  {
    location: "tests/*.ts",
    specifier: "../constants",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "tests/*.ts",
    specifier: "./../constants",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "tests/*.ts",
    specifier: "../../outside",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "tests/*.spec.ts", specifier: "#tests/e2e/constants" },

  {
    location: ".storybook/*.ts",
    specifier: "../constants",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "tests/e2e/*.ts", specifier: "#/env", pattern: SRC_IMPORT_RESTRICTION_PATTERN },
  { location: "tests/e2e/*.ts", specifier: "../common" },

  {
    location: "tests/e2e/*.ts",
    specifier: "../../constants",
    pattern: DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "tests/e2e/*.ts",
    specifier: "./../../constants",
    pattern: DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "src/*.ts", specifier: "#/env" },
  { location: "src/*.ts", specifier: "#package/constants" },

  {
    location: "src/*.ts",
    specifier: "#package/src/env",
    pattern: PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/*.ts",
    specifier: "#package/src",
    pattern: PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "src/*.ts", specifier: "#tests/common", pattern: TESTS_IMPORT_RESTRICTION_PATTERN },

  {
    location: "src/*.ts",
    specifier: "../constants",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/*.ts",
    specifier: "./../constants",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "src/common/*.ts", specifier: "../env" },

  {
    location: "src/common/*.ts",
    specifier: "#package/src/env",
    pattern: PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/common/*.ts",
    specifier: "#tests/common",
    pattern: TESTS_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/common/*.ts",
    specifier: "../../constants",
    pattern: DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/common/*.ts",
    specifier: "./../../constants",
    pattern: DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "src/*.spec.ts", specifier: "#tests/common" },
  { location: "src/*.spec.ts", specifier: "#tests/unit" },

  {
    location: "src/*.spec.ts",
    specifier: "#tests/common/constants",
    pattern: UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/*.spec.ts",
    specifier: "#tests/e2e/constants",
    pattern: UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/*.spec.ts",
    specifier: "#package/src/env",
    pattern: PACKAGE_SRC_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/*.spec.ts",
    specifier: "../constants",
    pattern: ROOT_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "src/common/*.spec.tsx", specifier: "#tests/unit" },

  {
    location: "src/common/*.spec.tsx",
    specifier: "#tests/unit/vitest.setup",
    pattern: UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
  },

  {
    location: "src/common/*.spec.tsx",
    specifier: "../../constants",
    pattern: DEEP_PARENT_IMPORT_RESTRICTION_PATTERN,
  },

  { location: "src/common/deep/*.test.ts", specifier: "#tests/common" },

  {
    location: "src/common/deep/*.test.ts",
    specifier: "#tests/e2e/constants",
    pattern: UNIT_TESTS_IMPORT_RESTRICTION_PATTERN,
  },
]

const fixtures = IMPORT_CASES.map(({ location, specifier, pattern }, index) => ({
  file: location.replace("*", `case-${index}`),
  specifier,
  pattern,
}))

let diagnostics: OxlintReport["diagnostics"] = []

beforeAll(() => {
  const directory = mkdtempSync(join(tmpdir(), "configs-oxlint-"))

  try {
    writeFileSync(
      join(directory, ".oxlintrc.json"),

      JSON.stringify({
        plugins: ["eslint"],

        rules: {
          [IMPORT_RESTRICTION_OXLINT_RULE_NAME]:
            baseOxlintConfig.rules[IMPORT_RESTRICTION_OXLINT_RULE_NAME],
        },

        overrides: baseOxlintConfig.overrides.map(({ files, rules }) => ({
          files,

          rules: {
            [IMPORT_RESTRICTION_OXLINT_RULE_NAME]: rules[IMPORT_RESTRICTION_OXLINT_RULE_NAME],
          },
        })),
      }),
    )

    for (const { file, specifier } of fixtures) {
      mkdirSync(dirname(join(directory, file)), { recursive: true })

      writeFileSync(
        join(directory, file),
        `import * as probe from "${specifier}"\n\nexport { probe }\n`,
      )
    }

    const { error, stdout } = spawnSync(
      OXLINT_BINARY_PATH,
      ["-c", ".oxlintrc.json", "--format", "json", ...fixtures.map(({ file }) => file)],
      { cwd: directory, encoding: "utf8" },
    )

    if (error) throw error

    diagnostics = (JSON.parse(stdout) as OxlintReport).diagnostics
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
})

it.each(fixtures)("$specifier in $file", ({ file, pattern }) => {
  const diagnosticMessages = diagnostics
    .filter(({ filename }) => filename === file)
    .map(({ help }) => help)

  expect(diagnosticMessages).toEqual(pattern ? [pattern.message] : [])
})
