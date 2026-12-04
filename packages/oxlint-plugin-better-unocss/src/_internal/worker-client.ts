import { fileURLToPath } from "node:url"

import type { Context } from "@oxlint/plugins"
import { createSyncFn, type Syncify } from "synckit"

import type { Conflict, RunTask, Task, TaskResults } from "./worker"

//! Names the built worker: Oxlint loads the plugin from `dist`, where its modules end in `.js`.
const WORKER_PATH = fileURLToPath(new URL("./worker.js", import.meta.url))

let runTask: Syncify<RunTask> | undefined

const getConfigPath = (settings: Readonly<Record<string, unknown>>): string | undefined => {
  const unocssSettings = settings.unocss

  return typeof unocssSettings === "object" &&
    unocssSettings !== null &&
    "configPath" in unocssSettings &&
    typeof unocssSettings.configPath === "string"
    ? unocssSettings.configPath
    : undefined
}

/**
 * Returns the result of a worker task, blocking until the worker thread answers. The first call
 * starts the worker thread, kept for the following calls.
 */
const run = <Name extends Task["name"]>(task: Task & { name: Name }): TaskResults[Name] => {
  runTask ??= createSyncFn<RunTask>(WORKER_PATH)

  //! The worker answers each task with the result type named after it.
  return runTask(task) as TaskResults[Name]
}

export const sortClassLists = (context: Context, classLists: string[][]): string[][] =>
  run({
    name: "sort",
    configPath: getConfigPath(context.settings),
    filename: context.filename,
    classLists,
  })

export const findConflicts = (context: Context, classLists: string[][]): Conflict[][] =>
  run({
    name: "find-conflicts",
    configPath: getConfigPath(context.settings),
    filename: context.filename,
    classLists,
  })

/**
 * Returns the classes of each class, expanding a variant group as UnoCSS's variant group
 * transformer does, as `sm:(p-2 m-1)` into `sm:p-2` and `sm:m-1`. A class parsing whole as a
 * utility, such as `w-(--size)`, stays whole.
 */
export const expandVariantGroups = (context: Context, classNames: string[]): string[][] =>
  run({
    name: "expand-groups",
    configPath: getConfigPath(context.settings),
    filename: context.filename,
    classNames,
  })

/**
 * Returns `text` formatted by oxfmt as the content of the linted file, with the oxfmt config
 * governing the file, or `undefined` when the config ignores the file or oxfmt fails to format
 * `text`.
 */
export const formatText = (context: Context, text: string): string | undefined =>
  run({ name: "format", filename: context.filename, text })
