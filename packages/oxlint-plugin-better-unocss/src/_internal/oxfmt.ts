import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { dirname, join, matchesGlob, relative, sep } from "node:path"
import { pathToFileURL } from "node:url"

import { format, type FormatConfig, type OxfmtConfig } from "oxfmt"

type ConfigLookupResult = {
  dirname: string
  content: OxfmtConfig
}

/**
 * Names of the config files read by oxfmt, in the order of its lookup within a directory.
 */
const CONFIG_FILE_NAMES = [".oxfmtrc.json", ".oxfmtrc.jsonc", "oxfmt.config.ts", "oxfmt.config.mts"]

/**
 * Matches a JSON string, captured to keep it, or a JSON comment.
 */
const STRING_OR_COMMENT_PATTERN = /("(?:[^"\\]|\\.)*")|\/\/.*|\/\*[\s\S]*?\*\//g

/**
 * Matches a JSON string, captured to keep it, or a comma ending an array or an object.
 */
const STRING_OR_TRAILING_COMMA_PATTERN = /("(?:[^"\\]|\\.)*")|,(?=\s*[\]}])/g

const configLookupCache = new Map<string, Promise<ConfigLookupResult | undefined>>()

const parseJsoncConfig = (text: string): OxfmtConfig => {
  const keepString = (_match: string, string?: string): string => string ?? ""

  return JSON.parse(
    text
      .replace(STRING_OR_COMMENT_PATTERN, keepString)
      .replace(STRING_OR_TRAILING_COMMA_PATTERN, keepString),
  )
}

const readConfig = async (path: string): Promise<OxfmtConfig> => {
  if (path.endsWith(".ts") || path.endsWith(".mts")) {
    //! A dynamic import: the config file is only found at runtime.
    const configModule: { default: OxfmtConfig } = await import(pathToFileURL(path).href)

    return configModule.default
  } else return parseJsoncConfig(await readFile(path, "utf8"))
}

/**
 * Returns the oxfmt config governing the files of `directory`, found as oxfmt finds it: in the
 * nearest directory holding a config file, from `directory` towards the filesystem root. Lookups
 * are cached per directory, for the lifetime of the worker.
 */
const getNearestConfig = (directory: string): Promise<ConfigLookupResult | undefined> => {
  let lookup = configLookupCache.get(directory)

  if (!lookup) {
    const path = CONFIG_FILE_NAMES.map((name) => join(directory, name)).find(existsSync)
    const parent = dirname(directory)

    if (path) {
      lookup = readConfig(path).then((content) => ({ dirname: directory, content }))
    } else lookup = parent === directory ? Promise.resolve(undefined) : getNearestConfig(parent)

    configLookupCache.set(directory, lookup)
  }

  return lookup
}

/**
 * Tells whether a file, at `path` from the directory of a config file, matches one of `patterns`,
 * read as gitignore patterns without negation: a pattern holding a slash matches the path of the
 * file or of one of its parent directories, any other pattern the name of one of them.
 */
const hasMatches = (path: string, patterns: string[] = []): boolean => {
  const names = path.split(sep)
  const paths = names.map((_name, index) => names.slice(0, index + 1).join("/"))

  return patterns.some((pattern) =>
    pattern.includes("/")
      ? paths.some((parentPath) => matchesGlob(parentPath, pattern.replace(/^\//, "")))
      : names.some((name) => matchesGlob(name, pattern)),
  )
}

/**
 * Returns the oxfmt options for the file `filename`: the options of its config file, with those of
 * the matching `overrides` entries applied in order, or oxfmt's defaults without a config file.
 * Returns `undefined` for a file matching the `ignorePatterns` of its config file. Fallback
 * options from `.editorconfig` files are not read.
 */
const getFormatOptions = async (filename: string): Promise<FormatConfig | undefined> => {
  const lookupResult = await getNearestConfig(dirname(filename))

  if (lookupResult) {
    const { ignorePatterns, overrides = [], ...options } = lookupResult.content
    const path = relative(lookupResult.dirname, filename)

    return hasMatches(path, ignorePatterns)
      ? undefined
      : overrides.reduce<FormatConfig>(
          (merged, override) =>
            hasMatches(path, override.files) && !hasMatches(path, override.excludeFiles)
              ? { ...merged, ...override.options }
              : merged,
          options,
        )
  } else return {}
}

/**
 * Returns `text` formatted by oxfmt as the content of the file `filename`, or `undefined` when the
 * oxfmt config ignores the file or oxfmt fails to format `text`.
 */
export const formatWithConfig = async (
  filename: string,
  text: string,
): Promise<string | undefined> => {
  const options = await getFormatOptions(filename)

  if (options) {
    const { code, errors } = await format(filename, text, options)

    return errors.length ? undefined : code
  } else return undefined
}
