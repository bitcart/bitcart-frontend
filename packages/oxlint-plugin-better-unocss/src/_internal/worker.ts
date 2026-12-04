import { dirname } from "node:path"
import process from "node:process"

import { loadConfig } from "@unocss/config"
import { runAsWorker } from "synckit"
import { createGenerator, expandVariantGroup, toEscapedSelector, type UnoGenerator } from "unocss"

import { formatWithConfig } from "./oxfmt"

export type Conflict = [className: string, otherClassName: string, properties: string[]]

/**
 * A worker task: `sort`, `find-conflicts` and `expand-groups` read classes of the linted file with
 * its UnoCSS config, and `format` formats a text as the content of the linted file with its oxfmt
 * config.
 */
export type Task =
  | {
      name: "sort" | "find-conflicts"
      configPath: string | undefined
      filename: string
      classLists: string[][]
    }
  | {
      name: "expand-groups"
      configPath: string | undefined
      filename: string
      classNames: string[]
    }
  | { name: "format"; filename: string; text: string }

/**
 * Results of the worker tasks, per task name: `sort` returns each class list in UnoCSS order,
 * `find-conflicts` returns the conflicts found in each class list, `expand-groups` returns the
 * classes of each class, and `format` returns the formatted text, or `undefined` for a text left
 * unformatted.
 */
export type TaskResults = {
  sort: string[][]
  "find-conflicts": Conflict[][]
  "expand-groups": string[][]
  format: string | undefined
}

export type RunTask = (task: Task) => Promise<TaskResults[Task["name"]]>

/**
 * CSS property names set by a utility, per rule path. A path is the at-rules wrapping the rule
 * followed by its selector, in which `&` replaces the class, letting utilities with the same
 * variants share their paths.
 */
type Declarations = Map<string, Set<string>>

const generators = new Map<string, Promise<UnoGenerator>>()

/**
 * Collator for ordering classes alphabetically the same way on every machine.
 */
const classNameCollator = new Intl.Collator("en")

/**
 * Returns the UnoCSS generator for a linted file, cached per config path or per searched directory.
 * The config is found at the `unocss.configPath` setting, named after the one read by
 * `@unocss/eslint-plugin` and resolved from the working directory, or else as the nearest
 * `uno.config` or `unocss.config` from the directory of the file towards the filesystem root.
 * Rejects when no config file is found. The generator runs with `details` enabled, exposing the
 * variant handlers of each parsed utility to `sortClasses`.
 */
const getGenerator = (configPath: string | undefined, filename: string): Promise<UnoGenerator> => {
  const searchFrom = configPath ? process.cwd() : dirname(filename)
  const cacheKey = configPath ?? searchFrom
  const cached = generators.get(cacheKey)

  if (cached) {
    return cached
  } else {
    const generator = loadConfig(searchFrom, configPath).then(({ config, sources }) => {
      if (!sources.length) throw new Error(`No UnoCSS config found from ${searchFrom}`)

      return createGenerator({ ...config, details: true, warn: false })
    })

    generators.set(cacheKey, generator)

    return generator
  }
}

const getPropertyNames = (body: string): string[] => {
  const declarations: string[] = []
  let depth = 0
  let quote: string | undefined
  let start = 0

  for (let index = 0; index < body.length; index++) {
    const char = body[index]

    if (quote) {
      if (char === quote && body[index - 1] !== "\\") quote = undefined
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === "(") {
      depth++
    } else if (char === ")") {
      depth--
    } else if (char === ";" && depth === 0) {
      declarations.push(body.slice(start, index))
      start = index + 1
    }
  }

  declarations.push(body.slice(start))

  return declarations.flatMap((declaration) => {
    const colon = declaration.indexOf(":")

    return colon > 0 ? [declaration.slice(0, colon).trim()] : []
  })
}

const getDeclarations = async (
  uno: UnoGenerator,
  className: string,
): Promise<Declarations | undefined> => {
  const utilities = await uno.parseToken(className)
  if (!utilities?.length) return undefined

  const classSelector = toEscapedSelector(className)
  const declarations: Declarations = new Map()

  for (const [, selector, body, parent] of utilities) {
    //* A utility without a selector emits raw CSS, and its class is excluded from the comparison.
    if (selector === undefined) return undefined

    //* `@property` rules only register the custom properties read by a utility, without setting
    //* styles.
    if (!selector.startsWith("@property")) {
      const path = `${parent ?? ""}${selector.replaceAll(classSelector, "&")}`
      const properties = declarations.get(path) ?? new Set()

      for (const property of getPropertyNames(body)) properties.add(property)
      declarations.set(path, properties)
    }
  }

  return declarations
}

/**
 * Returns the property names shared by two utilities in conflict, or `undefined` for utilities free
 * of conflict. As in better-tailwindcss, utilities conflict when they have the same rule paths and
 * set the same non-empty set of properties at each one. Partial overlaps, such as `text-sm` and
 * `leading-tight`, compose instead.
 */
const getSharedProperties = (
  declarations: Declarations,
  otherDeclarations: Declarations,
): string[] | undefined => {
  if (declarations.size !== otherDeclarations.size) return undefined

  const shared = new Set<string>()

  for (const [path, properties] of declarations) {
    const otherProperties = otherDeclarations.get(path)

    if (
      !otherProperties ||
      properties.size === 0 ||
      properties.size !== otherProperties.size ||
      ![...properties].every((property) => otherProperties.has(property))
    ) {
      return undefined
    }

    for (const property of properties) shared.add(property)
  }

  return [...shared]
}

/**
 * Returns the classes of a class: the class itself when it parses whole as a utility, such as
 * `w-(--size)`, else the expansion by `transformerVariantGroup`, as `sm:(p-2 m-1)` into `sm:p-2`
 * and `sm:m-1`. Unlike `sortRules` from `@unocss/core`, a class parsing whole keeps that reading:
 * `sortRules` expands `w-(--size)` into `w---size`, folding every `w-` class into it.
 */
const expandClass = async (uno: UnoGenerator, className: string): Promise<string[]> =>
  (await uno.parseToken(className))?.length
    ? [className]
    : expandVariantGroup(className).split(/\s+/)

/**
 * Returns the rank of a class as `sortRules` ranks it: by its number of variants, then by the
 * position of its rule. A variant group takes the rank of its first class in UnoCSS order.
 */
const getClassRank = async (uno: UnoGenerator, className: string): Promise<number | undefined> => {
  const ranks = await Promise.all(
    (await expandClass(uno, className)).map(async (name) => {
      const [utility] = (await uno.parseToken(name)) ?? []

      return utility ? utility[0] + (utility[5]?.variantHandlers.length ?? 0) * 1e5 : undefined
    }),
  )

  const knownRanks = ranks.filter((rank) => rank !== undefined)

  return knownRanks.length ? Math.min(...knownRanks) : undefined
}

/**
 * Returns classes in UnoCSS order, ranked by `getClassRank`, then alphabetically by
 * `classNameCollator`. Classes unknown to UnoCSS come first, ordered by `classNameCollator`, which
 * gives every set of classes a single order.
 */
const sortClasses = async (uno: UnoGenerator, classNames: string[]): Promise<string[]> => {
  const unknown: string[] = []
  const ranked: [rank: number, className: string][] = []

  for (const className of classNames) {
    const rank = await getClassRank(uno, className)

    if (rank === undefined) {
      unknown.push(className)
    } else ranked.push([rank, className])
  }

  ranked.sort(
    ([rank, className], [otherRank, otherClassName]) =>
      rank - otherRank || classNameCollator.compare(className, otherClassName),
  )

  return [...unknown.sort(classNameCollator.compare), ...ranked.map(([, className]) => className)]
}

const findClassConflicts = async (uno: UnoGenerator, classNames: string[]): Promise<Conflict[]> => {
  const uniqueClassNames = [...new Set(classNames)]
  const declarations = await Promise.all(uniqueClassNames.map((name) => getDeclarations(uno, name)))
  const conflicts: Conflict[] = []

  for (const [index, className] of uniqueClassNames.entries()) {
    for (let otherIndex = index + 1; otherIndex < uniqueClassNames.length; otherIndex++) {
      const classDeclarations = declarations[index]
      const otherDeclarations = declarations[otherIndex]
      const otherClassName = uniqueClassNames[otherIndex]

      const properties =
        classDeclarations && otherDeclarations
          ? getSharedProperties(classDeclarations, otherDeclarations)
          : undefined

      if (properties && otherClassName) conflicts.push([className, otherClassName, properties])
    }
  }

  return conflicts
}

const runTask: RunTask = async (task) => {
  if (task.name === "format") {
    return formatWithConfig(task.filename, task.text)
  } else {
    const uno = await getGenerator(task.configPath, task.filename)

    if (task.name === "expand-groups") {
      return Promise.all(task.classNames.map((className) => expandClass(uno, className)))
    } else if (task.name === "sort") {
      return Promise.all(task.classLists.map((classNames) => sortClasses(uno, classNames)))
    } else {
      return Promise.all(task.classLists.map((classNames) => findClassConflicts(uno, classNames)))
    }
  }
}

runAsWorker(runTask)
