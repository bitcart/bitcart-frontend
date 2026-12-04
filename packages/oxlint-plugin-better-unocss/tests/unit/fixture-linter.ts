import { spawnSync } from "node:child_process"
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { PACKAGE_DIR_PATH, REPO_DIR_PATH } from "#tests/common"

export type FixtureDiagnostic = {
  file: string
  rule: string
  line: number
  message: string
}

export type FixtureRun = {
  files: Record<string, string>
  diagnostics: FixtureDiagnostic[]
}

export type FixtureOptions = {
  rules: Record<string, unknown>

  /**
   * Lint and format rounds, each one an editor save running Oxlint fixes before oxfmt.
   */
  rounds?: number
}

type OxlintReport = {
  diagnostics: {
    code: string
    filename: string
    message: string
    labels: { span: { line: number } }[]
  }[]
}

const runBinary = (binary: "oxfmt" | "oxlint", args: string[], directory: string): string => {
  const { error, stdout } = spawnSync(join(PACKAGE_DIR_PATH, "node_modules/.bin", binary), args, {
    cwd: directory,
    encoding: "utf8",
    env: { ...process.env, LC_ALL: "lt_LT.UTF-8" },
  })

  if (error) throw error

  return stdout
}

export const lint = (
  files: Record<string, string>,
  { rules, rounds = 1 }: FixtureOptions,
): FixtureRun => {
  const directory = mkdtempSync(join(tmpdir(), "better-unocss-"))

  try {
    copyFileSync(join(REPO_DIR_PATH, ".oxfmtrc.json"), join(directory, ".oxfmtrc.json"))

    writeFileSync(
      join(directory, ".oxlintrc.json"),
      JSON.stringify({
        plugins: [],
        categories: { correctness: "off" },
        options: { reportUnusedDisableDirectives: "error" },
        jsPlugins: [join(PACKAGE_DIR_PATH, "dist/index.js")],
        settings: { unocss: { configPath: join(REPO_DIR_PATH, "packages/ui-kit/uno.config.ts") } },
        rules,
      }),
    )

    for (const [name, text] of Object.entries(files)) writeFileSync(join(directory, name), text)

    for (let round = 0; round < rounds; round++) {
      runBinary("oxlint", ["--fix", "-c", ".oxlintrc.json", "."], directory)
      runBinary("oxfmt", ["."], directory)
    }

    const report: OxlintReport = JSON.parse(
      runBinary("oxlint", ["--format", "json", "-c", ".oxlintrc.json", "."], directory),
    )

    return {
      files: Object.fromEntries(
        Object.keys(files).map((name) => [name, readFileSync(join(directory, name), "utf8")]),
      ),

      diagnostics: report.diagnostics.map(({ code, filename, message, labels }) => ({
        file: filename,
        rule: code,
        line: labels[0]?.span.line ?? 0,
        message,
      })),
    }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
