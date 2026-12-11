import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { beforeAll, describe, expect, it } from "vitest"

import { type FixtureRun, getSharedAggregationUtil, getSharedAggregatorFn, lint } from "#tests/unit"

const CLASS_FORMAT_RULES = {
  "better-unocss/class-format": unocssOxlintConfig.rules?.["better-unocss/class-format"],
}

const {
  name: AGGREGATOR_FN,
  module: AGGREGATOR_FN_MODULE,
  importText: AGGREGATOR_FN_IMPORT,
} = getSharedAggregatorFn()

const { name: AGGREGATION_UTIL } = getSharedAggregationUtil("better-unocss/class-format")

const SUBSTITUTION_MESSAGE =
  `\`\${}\` substitutes a value into a class template literal. Use \`${AGGREGATION_UTIL}()\` or ` +
  "variant branching via Class Variance Authority instead."

const BOUNDARY_CLASSES =
  "px-4 py-16 flex items-center justify-center min-h-dvh md:min-h-[calc(100dvh-4rem)]"

const LONG_CLASSES = `text-muted-foreground font-medium ${BOUNDARY_CLASSES}`

/**
 * An element holding the long classes, settled into a template literal wrapped in the class
 * aggregator function.
 */
const WRAPPED_PROBE = `export const Probe = () => (
  <div
    className={${AGGREGATOR_FN}(\`
      text-muted-foreground font-medium px-4 py-16 flex items-center justify-center min-h-dvh
      md:min-h-[calc(100dvh-4rem)]
    \`)}
  />
)
`

/**
 * Ways to write the same `className`, all of which settle into `SETTLED_LAYOUT`.
 */
const CLASS_NAME_FORMS: Record<string, (classes: string) => string> = {
  "a string": (classes) => `className="${classes}"`,

  "the class aggregator function around a string": (classes) =>
    `className={${AGGREGATOR_FN}("${classes}")}`,

  "the class aggregator function around a one-line template": (classes) =>
    `className={${AGGREGATOR_FN}(\`${classes}\`)}`,

  "a template": (classes) => `className={\`${classes}\`}`,

  "the class aggregator function around a ragged template": (classes) =>
    `className={${AGGREGATOR_FN}(\`\n ${classes.replaceAll(" m", "\n   m")}\n\`)}`,

  "the class aggregator function around a string on its own line": (classes) =>
    `className={${AGGREGATOR_FN}(\n  "${classes}",\n)}`,
}

/**
 * Returns a module holding the boundary classes as the only attribute of an element, then as one
 * of two attributes, then the long classes. As the only attribute, the boundary classes fit on a
 * line of their own but not on the line of the tag, where oxfmt keeps a lone string attribute.
 */
const createLayoutModule = (form: (classes: string) => string): string => `
${AGGREGATOR_FN_IMPORT}

export const keep = ${AGGREGATOR_FN}

export const Single = () => <div ${form(BOUNDARY_CLASSES)}>text</div>

export const Multiple = () => <div id="probe" ${form(BOUNDARY_CLASSES)}>text</div>

export const Long = () => <div ${form(LONG_CLASSES)} />
`

const SETTLED_LAYOUT = `${AGGREGATOR_FN_IMPORT}

export const keep = ${AGGREGATOR_FN}

export const Single = () => (
  <div
    className={${AGGREGATOR_FN}(\`
      px-4 py-16 flex items-center justify-center min-h-dvh
      md:min-h-[calc(100dvh-4rem)]
    \`)}
  >
    text
  </div>
)

export const Multiple = () => (
  <div
    id="probe"
    className="px-4 py-16 flex items-center justify-center min-h-dvh md:min-h-[calc(100dvh-4rem)]"
  >
    text
  </div>
)

export const Long = () => (
  <div
    className={${AGGREGATOR_FN}(\`
      text-muted-foreground font-medium px-4 py-16 flex items-center justify-center min-h-dvh
      md:min-h-[calc(100dvh-4rem)]
    \`)}
  />
)
`

const getLayoutFile = (form: string): string =>
  `layout-${Object.keys(CLASS_NAME_FORMS).indexOf(form)}.tsx`

const UNSORTED_LONG_CLASSES = LONG_CLASSES.split(" ").toReversed().join(" ")

const UNSORTED_PROBE = `export const Probe = () => (\n  <div className="${UNSORTED_LONG_CLASSES}" />\n)\n`

/**
 * Files binding the name of the class aggregator function to something other than the named value
 * import of the function from its module where a long `className` calls for the function, written
 * in oxfmt's layout.
 */
const BLOCKED_AGGREGATOR_FILES: Record<string, string> = {
  "local-declaration.tsx":
    `const ${AGGREGATOR_FN} = (...classes: string[]): string => classes.join(" ")\n\n` +
    `export const local = ${AGGREGATOR_FN}("p-2")\n\n` +
    UNSORTED_PROBE,

  "import-equals.tsx":
    `import ${AGGREGATOR_FN} = Utils.${AGGREGATOR_FN}\n\n` +
    `export const local = ${AGGREGATOR_FN}\n\n` +
    UNSORTED_PROBE,

  "namespace-import.tsx":
    `import * as ${AGGREGATOR_FN} from "${AGGREGATOR_FN_MODULE}"\n\n` +
    `export const local = ${AGGREGATOR_FN}\n\n` +
    UNSORTED_PROBE,

  "default-import.tsx":
    `import ${AGGREGATOR_FN} from "${AGGREGATOR_FN_MODULE}"\n\n` +
    `export const local = ${AGGREGATOR_FN}\n\n` +
    UNSORTED_PROBE,

  "other-module-import.tsx":
    `import { ${AGGREGATOR_FN} } from "./classes"\n\n` +
    `export const local = ${AGGREGATOR_FN}\n\n` +
    UNSORTED_PROBE,

  "type-import-elsewhere.tsx":
    `import { type ${AGGREGATOR_FN} } from "./classes"\n\n` +
    `export type Join = typeof ${AGGREGATOR_FN}\n\n` +
    UNSORTED_PROBE,

  "shadowing-parameter.tsx":
    `${AGGREGATOR_FN_IMPORT}\n\n` +
    `export const Outer = () => <div className={${AGGREGATOR_FN}("flex", "p-2")} />\n\n` +
    `export const Inner = (${AGGREGATOR_FN}: string) => (\n` +
    "  <div\n" +
    `    title={${AGGREGATOR_FN}}\n` +
    `    className="${UNSORTED_LONG_CLASSES}"\n` +
    "  />\n" +
    ")\n",
}

describe("better-unocss/class-format", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        ...Object.fromEntries(
          Object.entries(CLASS_NAME_FORMS).map(([form, write]) => [
            getLayoutFile(form),
            createLayoutModule(write),
          ]),
        ),

        "use-client.tsx": `"use client"\n\nexport const Probe = () => <div className="${LONG_CLASSES}" />\n`,
        "locale.tsx": `export const Probe = () => <div className="text-yellow-500 text-lime-500" />\n`,

        "unknown.tsx":
          'export const First = () => <div className="zeta-x flex alpha-y" />\n\n' +
          'export const Second = () => <div className="alpha-y flex zeta-x" />\n',

        "unwrap.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const Probe = () => <div className={${AGGREGATOR_FN}("p-2 m-1")} />\n`,

        "unwrap-after-default-import.tsx":
          `import join, { ${AGGREGATOR_FN} /* {classes} */ } from "${AGGREGATOR_FN_MODULE}"\n\n` +
          "export const keep = join\n\n" +
          `export const Probe = () => <div className={${AGGREGATOR_FN}("p-2 m-1")} />\n`,

        "foreign-wrapper.tsx":
          `const ${AGGREGATOR_FN} = (...classes: string[]): string => ["base", ...classes].join(" ")\n\n` +
          `export const Probe = () => <div className={${AGGREGATOR_FN}("p-2 m-1")} />\n`,

        "inline-type-import.tsx":
          `import { type ${AGGREGATOR_FN} } from "${AGGREGATOR_FN_MODULE}"\n\n` +
          `export type Join = typeof ${AGGREGATOR_FN}\n\n` +
          `export const Probe = () => <div className="${LONG_CLASSES}" />\n`,

        "type-only-declaration.tsx":
          `import type { ClassValue, ${AGGREGATOR_FN} } from "${AGGREGATOR_FN_MODULE}"\n\n` +
          `export type Join = typeof ${AGGREGATOR_FN}\n` +
          "export type Value = ClassValue\n\n" +
          `export const Probe = () => <div className="${LONG_CLASSES}" />\n`,

        "types.ts": `import type { ClassName as Classes } from "@bitcart/core/types"

export const ERROR_VARIANTS = { network: "Check the the network and retry the payment" }
export const BADGE_CLASS_NAMES = { info: "text-sm p-2 text-sm" }
export const PANEL: Panel = { root: "p-2 m-1", title: "Pay the the invoice" }
export const TONES: ToneClasses = { info: "p-2 m-1" }
export const SIZES = { sm: "p-2 m-1" } as const satisfies Record<"sm", Classes>
export const GAPS: readonly ClassName[] = ["p-2 m-1"]
export const getPadding = (): ClassName => "p-2 m-1"

interface Panel extends Record<"root", ClassName> {
  title: string
}

type ToneClasses = Partial<Record<"info" | "warning", ClassName>>
`,

        "attributes.tsx":
          'export const Link = () => <A linkClassName="p-2 m-1" title="Pay the the invoice" />\n\n' +
          'export const Slots = () => <A classNames={{ root: "p-2 m-1", icon: { box: "p-2 m-1" } }} />\n\n' +
          'export const Rank = () => <A data-classes="p-2 m-1" classification="top top" />\n',

        "keys.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const short = (a: boolean) => ${AGGREGATOR_FN}({ "p-2 m-1": a, [\`gap-2 flex\`]: a })\n\n` +
          `export const long = (a: boolean) => ${AGGREGATOR_FN}({ "${LONG_CLASSES}": a })\n\n` +
          `export const collapsed = (a: boolean) => ${AGGREGATOR_FN}({ [\`\n  p-2 m-1\n\`]: a })\n`,

        "groups.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          'export const Grouped = () => <div className="sm:(p-2 m-1) sm:block flex hover:(p-1 m-2) sm:text-sm" />\n\n' +
          "export const Bracketed = () => <div className=\"content-['('] flex p-1\" />\n\n" +
          `export const split = (size: number) => ${AGGREGATOR_FN}(\`sm:(p-\${size} m-1) flex m-2\`)\n\n` +
          "export const Stacked = () => <div className={`sm:(\n  p-2\n  m-1\n) flex`} />\n\n" +
          `export const stacked = ${AGGREGATOR_FN}(\`hover:(\n\tp-1\n\tm-2\n) flex\`)\n`,

        "stacked-group.ts":
          'import type { ClassName } from "@bitcart/core/types"\n\n' +
          "export const PANEL: ClassName = `sm:(\n  p-2\n  m-1\n) flex`\n",

        "returns.ts": `import type { ClassName } from "@bitcart/core/types"

export function tone(kind: string): ClassName {
  if (kind === "a") return "p-2 m-1"

  switch (kind) {
    case "b":
      return "gap-2 flex"
    default:
      return "p-2 m-1"
  }
}

export const label = (): ClassName => {
  const text = () => "Pay the the invoice"

  return text()
}
`,

        "union.ts": `import type { ClassName } from "@bitcart/core/types"

type Panel = ClassName | { label: string }
type Tone = ClassName
type MaybeTone = Tone | undefined
type Labelled = Tone | { label: string }
type Notice = MaybeTone | { label: string }
type Item = { kind: "classes"; value: ClassName } | { kind: "text"; value: string }
type Field = { value: ClassName } | { value: string }
type Slot = { className: ClassName } | { label: string }

export const panel: Panel = { label: "Pay the the invoice" }
export const labelled: Labelled = { label: "Pay the the invoice" }
export const notice: Notice = { label: "Pay the the invoice" }
export const panelClasses: Panel = "p-2 m-1"
export const labelledClasses: Labelled = "p-2 m-1"
export const optional: ClassName[] | undefined = ["p-2 m-1"]
export const classesItem: Item = { kind: "classes", value: "p-2 m-1" }
export const textItem: Item = { kind: "text", value: "Pay the the invoice" }
export const field: Field = { value: "p-2 m-1" }
export const slot: Slot = { className: "p-2 m-1" }
`,

        "union-kinds.ts": `import type { ClassName } from "@bitcart/core/types"

type Shortcut = ClassName | ClassName[]
type Slot = { value: ClassName } | { value: ClassName[] }

export const SHORTCUT: Shortcut = ["p-2 m-1"]
export const SLOT: Slot = { value: ["p-2 m-1"] }
`,

        "keyed.ts": `import type { ClassName } from "@bitcart/core/types"

import type { Size } from "./size"

type Panel = Record<keyof { root: unknown }, ClassName> & { label: string }
type Notice = Record<Size, ClassName> | { label: string }
type Data = { [Key in string as \`data-\${Key}\`]: ClassName } & { label: string }
type Slots = Record<string, ClassName> & { root: ClassName }

interface Card extends Record<Size, ClassName> {
  title: string
}

export const SIZES: Record<Size, ClassName> = { sm: "p-2 m-1" }
export const PANEL: Panel = { root: "p-2 m-1", label: "Pay the the invoice" }
export const NOTICE: Notice = { label: "Pay the the invoice" }
export const DATA: Data = { "data-state": "p-2 m-1", label: "Pay the the invoice" }
export const SLOTS: Slots = { root: "p-2 m-1", icon: "p-2 m-1" }
export const CARD: Card = { sm: "p-2 m-1", title: "Pay the the invoice" }
`,

        "named.ts": `import type { ClassName } from "@bitcart/core/types"

type Slots = Record<string, ClassName> & { label: string }
type Indexed = { [key: string]: ClassName } & { caption: string }

interface Card extends Record<string, ClassName> {
  title: string
}

interface Theme {
  hint: string
}

interface Theme {
  [key: string]: ClassName
}

export const SLOTS: Slots = { root: "p-2 m-1", label: "Pay the the invoice" }
export const INDEXED: Indexed = { root: "p-2 m-1", caption: "Pay the the invoice" }
export const CARD: Card = { root: "p-2 m-1", title: "Pay the the invoice" }
export const THEME: Theme = { root: "p-2 m-1", hint: "Pay the the invoice" }
`,

        "scopes.ts": `import type { ClassName } from "@bitcart/core/types"

type Panel = Record<string, ClassName>
type Label = { text: string }
type Notice = { label: Label }
type Box<Panel> = { panel: Panel }

export const PANEL: Panel = { root: "p-2 m-1" }
export const BOX: Box<{ label: string }> = { panel: { label: "Pay the the invoice" } }

export const render = () => {
  type Panel = { label: string }
  type Label = Record<string, ClassName>

  const panel: Panel = { label: "Pay the the invoice" }
  const notice: Notice = { label: { text: "Pay the the invoice" } }

  return [panel, notice]
}

export const shade = () => {
  type ClassName = string

  const padding: ClassName = "p-2 m-1"

  return padding
}
`,

        "entity.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const Probe = () => <div className={${AGGREGATOR_FN}("before:content-['&amp;'] flex")} />\n`,

        "attribute-entity.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const keep = ${AGGREGATOR_FN}\n\n` +
          `export const Probe = () => <div className="before:content-['&amp;'] ${LONG_CLASSES}" />\n`,

        "choice.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const choose = (a: boolean) => ${AGGREGATOR_FN}(a ? "p-2 m-1" : "gap-2 flex", [a ? "p-2 m-1" : ""])\n`,

        "cva.ts": `import { cva } from "class-variance-authority"

export const badgeVariants = cva("p-2 m-1", {
  variants: {
    variant: {
      app: "border-pending/40 text-pending border-pending/40",
      list: ["border-pending/40 text-pending", "p-2 m-1"],
    },
  },
  compoundVariants: [{ variant: "app", class: "p-2 m-1" }],
  defaultVariants: { variant: "app" },
})
`,
      },
      { rules: CLASS_FORMAT_RULES },
    )
  }, 60_000)

  it.each(Object.keys(CLASS_NAME_FORMS))("settles a className written as %s", (form) => {
    expect(run.files[getLayoutFile(form)]).toBe(SETTLED_LAYOUT)
  })

  it("imports the class aggregator function after the directives opening a file without imports", () => {
    expect(run.files["use-client.tsx"]).toBe(
      `"use client"\n\n${AGGREGATOR_FN_IMPORT}\n\n${WRAPPED_PROBE}`,
    )
  })

  it("orders classes alphabetically in English whatever the locale", () => {
    expect(run.files["locale.tsx"]).toBe(
      'export const Probe = () => <div className="text-lime-500 text-yellow-500" />\n',
    )
  })

  it("puts classes unknown to UnoCSS first, in alphabetical order", () => {
    expect(run.files["unknown.tsx"]).toBe(
      'export const First = () => <div className="alpha-y zeta-x flex" />\n\n' +
        'export const Second = () => <div className="alpha-y zeta-x flex" />\n',
    )
  })

  it("removes the class aggregator function's import left unused by unwrapping a className", () => {
    expect(run.files["unwrap.tsx"]).toBe('export const Probe = () => <div className="m-1 p-2" />\n')
  })

  it("removes the class aggregator function's specifier after a default import up to the closing brace, past braces in a comment", () => {
    expect(run.files["unwrap-after-default-import.tsx"]).toBe(
      `import join from "${AGGREGATOR_FN_MODULE}"\n\n` +
        "export const keep = join\n\n" +
        'export const Probe = () => <div className="m-1 p-2" />\n',
    )
  })

  it("keeps a call to another function named like the class aggregator function, sorting the classes of its argument", () => {
    expect(run.files["foreign-wrapper.tsx"]).toBe(
      `const ${AGGREGATOR_FN} = (...classes: string[]): string => ["base", ...classes].join(" ")\n\n` +
        `export const Probe = () => <div className={${AGGREGATOR_FN}("m-1 p-2")} />\n`,
    )
  })

  it("turns an inline type-only import of the class aggregator function into a value import", () => {
    expect(run.files["inline-type-import.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\nexport type Join = typeof ${AGGREGATOR_FN}\n\n${WRAPPED_PROBE}`,
    )
  })

  it("turns the class aggregator function into a value import out of a type-only declaration, keeping its other specifiers type-only", () => {
    expect(run.files["type-only-declaration.tsx"]).toBe(
      `import { type ClassValue, ${AGGREGATOR_FN} } from "${AGGREGATOR_FN_MODULE}"\n\n` +
        `export type Join = typeof ${AGGREGATOR_FN}\n` +
        "export type Value = ClassValue\n\n" +
        WRAPPED_PROBE,
    )
  })

  it("rewrites only the values typed with the class type, through types declared in the file", () => {
    expect(run.files["types.ts"])
      .toBe(`import type { ClassName as Classes } from "@bitcart/core/types"

export const ERROR_VARIANTS = { network: "Check the the network and retry the payment" }
export const BADGE_CLASS_NAMES = { info: "text-sm p-2 text-sm" }
export const PANEL: Panel = { root: "m-1 p-2", title: "Pay the the invoice" }
export const TONES: ToneClasses = { info: "m-1 p-2" }
export const SIZES = { sm: "m-1 p-2" } as const satisfies Record<"sm", Classes>
export const GAPS: readonly ClassName[] = ["m-1 p-2"]
export const getPadding = (): ClassName => "m-1 p-2"

interface Panel extends Record<"root", ClassName> {
  title: string
}

type ToneClasses = Partial<Record<"info" | "warning", ClassName>>
`)
  })

  it("formats attributes naming classes in a separate word, with object values set to them", () => {
    expect(run.files["attributes.tsx"]).toBe(
      'export const Link = () => <A linkClassName="m-1 p-2" title="Pay the the invoice" />\n\n' +
        'export const Slots = () => <A classNames={{ root: "m-1 p-2", icon: { box: "m-1 p-2" } }} />\n\n' +
        'export const Rank = () => <A data-classes="m-1 p-2" classification="top top" />\n',
    )
  })

  it("formats every class string of a cva() call", () => {
    expect(run.files["cva.ts"]).toBe(`import { cva } from "class-variance-authority"

export const badgeVariants = cva("m-1 p-2", {
  variants: {
    variant: {
      app: "text-pending border-pending/40",
      list: ["text-pending border-pending/40", "m-1 p-2"],
    },
  },
  compoundVariants: [{ variant: "app", class: "m-1 p-2" }],
  defaultVariants: { variant: "app" },
})
`)
  })

  it("formats both branches of a choice between class strings", () => {
    expect(run.files["choice.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\n` +
        `export const choose = (a: boolean) => ${AGGREGATOR_FN}(a ? "m-1 p-2" : "flex gap-2", [a ? "m-1 p-2" : ""])\n`,
    )
  })

  it("keeps one-line keys in their form, and wraps long ones in computed templates", () => {
    expect(run.files["keys.tsx"]).toBe(`${AGGREGATOR_FN_IMPORT}

export const short = (a: boolean) => ${AGGREGATOR_FN}({ "m-1 p-2": a, [\`flex gap-2\`]: a })

export const long = (a: boolean) =>
  ${AGGREGATOR_FN}({
    [\`
      text-muted-foreground font-medium px-4 py-16 flex items-center justify-center min-h-dvh
      md:min-h-[calc(100dvh-4rem)]
    \`]: a,
  })

export const collapsed = (a: boolean) => ${AGGREGATOR_FN}({ [\`m-1 p-2\`]: a })
`)
  })

  it("ranks variant groups by their classes, keeps them whole, and leaves a group split by an expression in place", () => {
    expect(run.files["groups.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\n` +
        "export const Grouped = () => (\n" +
        '  <div className="flex sm:text-sm hover:(p-1 m-2) sm:(p-2 m-1) sm:block" />\n' +
        ")\n\n" +
        "export const Bracketed = () => <div className=\"p-1 flex content-['(']\" />\n\n" +
        `export const split = (size: number) => ${AGGREGATOR_FN}(\`sm:(p-\${size} m-1) flex m-2\`)\n\n` +
        'export const Stacked = () => <div className="flex sm:(p-2 m-1)" />\n\n' +
        `export const stacked = ${AGGREGATOR_FN}("flex hover:(p-1 m-2)")\n`,
    )
  })

  it("collapses a variant group written across lines before turning its template into a string", () => {
    expect(run.files["stacked-group.ts"]).toBe(
      'import type { ClassName } from "@bitcart/core/types"\n\n' +
        'export const PANEL: ClassName = "flex sm:(p-2 m-1)"\n',
    )
  })

  it("formats every return of a marked function, without entering nested functions", () => {
    expect(run.files["returns.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

export function tone(kind: string): ClassName {
  if (kind === "a") return "m-1 p-2"

  switch (kind) {
    case "b":
      return "flex gap-2"
    default:
      return "m-1 p-2"
  }
}

export const label = (): ClassName => {
  const text = () => "Pay the the invoice"

  return text()
}
`)
  })

  it("applies the class type in a union through the members able to hold the value, leaving a value held by several members untouched unless all of them mark it", () => {
    expect(run.files["union.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

type Panel = ClassName | { label: string }
type Tone = ClassName
type MaybeTone = Tone | undefined
type Labelled = Tone | { label: string }
type Notice = MaybeTone | { label: string }
type Item = { kind: "classes"; value: ClassName } | { kind: "text"; value: string }
type Field = { value: ClassName } | { value: string }
type Slot = { className: ClassName } | { label: string }

export const panel: Panel = { label: "Pay the the invoice" }
export const labelled: Labelled = { label: "Pay the the invoice" }
export const notice: Notice = { label: "Pay the the invoice" }
export const panelClasses: Panel = "m-1 p-2"
export const labelledClasses: Labelled = "m-1 p-2"
export const optional: ClassName[] | undefined = ["m-1 p-2"]
export const classesItem: Item = { kind: "classes", value: "m-1 p-2" }
export const textItem: Item = { kind: "text", value: "Pay the the invoice" }
export const field: Field = { value: "p-2 m-1" }
export const slot: Slot = { className: "m-1 p-2" }
`)
  })

  it("rules the class type out of a union for a value of another kind held by another member", () => {
    expect(run.files["union-kinds.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

type Shortcut = ClassName | ClassName[]
type Slot = { value: ClassName } | { value: ClassName[] }

export const SHORTCUT: Shortcut = ["m-1 p-2"]
export const SLOT: Slot = { value: ["m-1 p-2"] }
`)
  })

  it("formats the values of record and mapped types on the keys admitted by their key type, leaving properties of unknown membership untouched", () => {
    expect(run.files["keyed.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

import type { Size } from "./size"

type Panel = Record<keyof { root: unknown }, ClassName> & { label: string }
type Notice = Record<Size, ClassName> | { label: string }
type Data = { [Key in string as \`data-\${Key}\`]: ClassName } & { label: string }
type Slots = Record<string, ClassName> & { root: ClassName }

interface Card extends Record<Size, ClassName> {
  title: string
}

export const SIZES: Record<Size, ClassName> = { sm: "m-1 p-2" }
export const PANEL: Panel = { root: "p-2 m-1", label: "Pay the the invoice" }
export const NOTICE: Notice = { label: "Pay the the invoice" }
export const DATA: Data = { "data-state": "p-2 m-1", label: "Pay the the invoice" }
export const SLOTS: Slots = { root: "m-1 p-2", icon: "m-1 p-2" }
export const CARD: Card = { sm: "p-2 m-1", title: "Pay the the invoice" }
`)
  })

  it("keeps a property declared by name in one part of an intersection or interface out of reach of the index signatures and string keys of the other parts", () => {
    expect(run.files["named.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

type Slots = Record<string, ClassName> & { label: string }
type Indexed = { [key: string]: ClassName } & { caption: string }

interface Card extends Record<string, ClassName> {
  title: string
}

interface Theme {
  hint: string
}

interface Theme {
  [key: string]: ClassName
}

export const SLOTS: Slots = { root: "m-1 p-2", label: "Pay the the invoice" }
export const INDEXED: Indexed = { root: "m-1 p-2", caption: "Pay the the invoice" }
export const CARD: Card = { root: "m-1 p-2", title: "Pay the the invoice" }
export const THEME: Theme = { root: "m-1 p-2", hint: "Pay the the invoice" }
`)
  })

  it("resolves a type name in the innermost scope declaring it, type parameters included, and the names inside a declaration in the scope of that declaration", () => {
    expect(run.files["scopes.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

type Panel = Record<string, ClassName>
type Label = { text: string }
type Notice = { label: Label }
type Box<Panel> = { panel: Panel }

export const PANEL: Panel = { root: "m-1 p-2" }
export const BOX: Box<{ label: string }> = { panel: { label: "Pay the the invoice" } }

export const render = () => {
  type Panel = { label: string }
  type Label = Record<string, ClassName>

  const panel: Panel = { label: "Pay the the invoice" }
  const notice: Notice = { label: { text: "Pay the the invoice" } }

  return [panel, notice]
}

export const shade = () => {
  type ClassName = string

  const padding: ClassName = "m-1 p-2"

  return padding
}
`)
  })

  it("keeps the class aggregator function around a string holding an HTML entity", () => {
    expect(run.files["entity.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\n` +
        `export const Probe = () => <div className={${AGGREGATOR_FN}("flex before:content-['&amp;']")} />\n`,
    )
  })

  it("leaves a class attribute string holding an HTML entity untouched", () => {
    expect(run.files["attribute-entity.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\n` +
        `export const keep = ${AGGREGATOR_FN}\n\n` +
        "export const Probe = () => (\n" +
        `  <div className="before:content-['&amp;'] ${LONG_CLASSES}" />\n` +
        ")\n",
    )
  })

  it("leaves nothing to fix after one save, reporting only the substitution of a class template literal", () => {
    expect(run.diagnostics.map(({ file, line, message }) => ({ file, line, message }))).toEqual([
      { file: "groups.tsx", line: 9, message: SUBSTITUTION_MESSAGE },
    ])
  })
})

describe("better-unocss/class-format with object keys holding the same classes", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        "probe.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const toggle = (a: boolean, b: boolean) => ${AGGREGATOR_FN}({ "p-2 m-1": a, "m-1 p-2": b, "gap-2 flex": a })\n`,

        "escaped-key.tsx":
          `${AGGREGATOR_FN_IMPORT}\n\n` +
          `export const toggle = (a: boolean, b: boolean) => ${AGGREGATOR_FN}({ "p-2 m-1": a, "m-1\\x20p-2": b })\n`,
      },
      { rules: CLASS_FORMAT_RULES },
    )
  }, 60_000)

  it("sorts the other keys only, and reports the keys holding the same classes", () => {
    expect(run.files["probe.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\n` +
        "export const toggle = (a: boolean, b: boolean) =>\n" +
        `  ${AGGREGATOR_FN}({ "p-2 m-1": a, "m-1 p-2": b, "flex gap-2": a })\n`,
    )

    expect(
      run.diagnostics
        .filter(({ file }) => file === "probe.tsx")
        .map(({ line, message }) => ({ line, message })),
    ).toEqual([
      { line: 4, message: expect.stringContaining("Another key of this object") },
      { line: 4, message: expect.stringContaining("Another key of this object") },
    ])
  })

  it("compares a key holding an escape by its value, reporting it with the key matching that value", () => {
    expect(run.files["escaped-key.tsx"]).toBe(
      `${AGGREGATOR_FN_IMPORT}\n\n` +
        `export const toggle = (a: boolean, b: boolean) => ${AGGREGATOR_FN}({ "p-2 m-1": a, "m-1\\x20p-2": b })\n`,
    )

    expect(
      run.diagnostics
        .filter(({ file }) => file === "escaped-key.tsx")
        .map(({ message }) => message),
    ).toEqual([
      expect.stringContaining("Another key of this object"),
      expect.stringContaining("Another key of this object"),
    ])
  })
})

describe("better-unocss/class-format with substitutions in class template literals", () => {
  const PROBE = `${AGGREGATOR_FN_IMPORT}

export const Probe = ({ size }: { size: string }) => (
  <div className={${AGGREGATOR_FN}(\`m-1 p-\${size}\`)} title={\`Size \${size}\`}>
    <span className={${AGGREGATOR_FN}(\`gap-\${size} m-\${size}\`, "p-1")} />
  </div>
)
`

  let run: FixtureRun

  beforeAll(() => {
    run = lint({ "probe.tsx": PROBE }, { rules: CLASS_FORMAT_RULES })
  }, 60_000)

  it("reports every substitution of a class template literal, proposing the class aggregation utilities or variants, without a fix", () => {
    expect(run.files["probe.tsx"]).toBe(PROBE)

    expect(run.diagnostics.map(({ line, message }) => ({ line, message }))).toEqual(
      [4, 5, 5].map((line) => ({ line, message: SUBSTITUTION_MESSAGE })),
    )
  })
})

describe("better-unocss/class-format with values of the class type", () => {
  const CLASS_TYPE_MESSAGE =
    "`ClassName` must be a `string` type alias and is intended for class name strings only."

  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        "class-type.ts": `import type { ClassName } from "@bitcart/core/types"

export const PADDING: ClassName = "p-2 m-1"
export const COUNT: ClassName = 42
export const SETTINGS: ClassName = { label: "Pay the the invoice" }
export const CHOICE: ClassName | number = 42
export const FLAG: ClassName | undefined = false
export const pick = (wide: boolean): ClassName => (wide ? "p-2 m-1" : 0)
export const TOGGLE: ClassName | number = false
`,

        "renamed.ts": `import type { ClassName as Classes } from "@bitcart/core/types"

import type { Tone as ClassName } from "./tones"

export const PADDING: Classes = "p-2 m-1"
export const TONE: ClassName = "p-2 m-1"
export const SETTINGS: ClassName = { label: "Pay the the invoice" }
`,

        "redefined.ts": `import type { Tone } from "./tones"

interface ClassName {
  label: string
}

export const SETTINGS: ClassName = { label: "Pay the the invoice" }

export const count = () => {
  type ClassName = number

  const value: ClassName = 42

  return value
}

export const tone = () => {
  type ClassName = Tone

  const value: ClassName = "p-2 m-1"

  return value
}
`,
      },
      { rules: CLASS_FORMAT_RULES },
    )
  }, 60_000)

  const getReports = (file: string) =>
    run.diagnostics
      .filter((diagnostic) => diagnostic.file === file)
      .map(({ line, message }) => ({ line, message }))

  it("formats string values of the class type and reports values of other kinds, unless another member of a union holds them", () => {
    expect(run.files["class-type.ts"]).toBe(`import type { ClassName } from "@bitcart/core/types"

export const PADDING: ClassName = "m-1 p-2"
export const COUNT: ClassName = 42
export const SETTINGS: ClassName = { label: "Pay the the invoice" }
export const CHOICE: ClassName | number = 42
export const FLAG: ClassName | undefined = false
export const pick = (wide: boolean): ClassName => (wide ? "p-2 m-1" : 0)
export const TOGGLE: ClassName | number = false
`)

    expect(getReports("class-type.ts")).toEqual(
      [4, 5, 7, 8, 9].map((line) => ({ line, message: CLASS_TYPE_MESSAGE })),
    )
  })

  it("trusts a renamed import of the class type, and any import bound to the name of the class type", () => {
    expect(run.files["renamed.ts"])
      .toBe(`import type { ClassName as Classes } from "@bitcart/core/types"

import type { Tone as ClassName } from "./tones"

export const PADDING: Classes = "m-1 p-2"
export const TONE: ClassName = "m-1 p-2"
export const SETTINGS: ClassName = { label: "Pay the the invoice" }
`)

    expect(getReports("renamed.ts")).toEqual([{ line: 7, message: CLASS_TYPE_MESSAGE }])
  })

  it("turns the class type off where a scope redefines it as a non-string type, and keeps it for an alias to a type unknown in the file", () => {
    expect(run.files["redefined.ts"]).toBe(`import type { Tone } from "./tones"

interface ClassName {
  label: string
}

export const SETTINGS: ClassName = { label: "Pay the the invoice" }

export const count = () => {
  type ClassName = number

  const value: ClassName = 42

  return value
}

export const tone = () => {
  type ClassName = Tone

  const value: ClassName = "m-1 p-2"

  return value
}
`)

    expect(getReports("redefined.ts")).toEqual([])
  })
})

describe("better-unocss/class-format where the class aggregator function's name refers to a binding other than a value import", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      {
        ...BLOCKED_AGGREGATOR_FILES,

        "scoped-declaration.tsx":
          "export const Other = () => {\n" +
          `  const ${AGGREGATOR_FN} = (...classes: string[]): string => classes.join(" ")\n\n` +
          `  return <span title={${AGGREGATOR_FN}("a")} />\n` +
          "}\n\n" +
          `export const Probe = () => <div className="${LONG_CLASSES}" />\n`,
      },
      { rules: CLASS_FORMAT_RULES },
    )
  }, 60_000)

  it.each(Object.keys(BLOCKED_AGGREGATOR_FILES))(
    "leaves %s untouched and asks to rename the binding",
    (name) => {
      expect(run.files[name]).toBe(BLOCKED_AGGREGATOR_FILES[name])

      expect(
        run.diagnostics.filter(({ file }) => file.endsWith(name)).map(({ message }) => message),
      ).toEqual([
        `Formatting this class attribute requires importing the \`${AGGREGATOR_FN}\` class ` +
          "aggregator function, but this name is already in use in this module. Rename the " +
          `existing \`${AGGREGATOR_FN}\` binding to resolve the conflict.`,
      ])
    },
  )

  it("imports the class aggregator function for a class string out of reach of a local binding of its name", () => {
    expect(run.files["scoped-declaration.tsx"]).toBe(`${AGGREGATOR_FN_IMPORT}

export const Other = () => {
  const ${AGGREGATOR_FN} = (...classes: string[]): string => classes.join(" ")

  return <span title={${AGGREGATOR_FN}("a")} />
}

${WRAPPED_PROBE}`)

    expect(run.diagnostics.filter(({ file }) => file.endsWith("scoped-declaration.tsx"))).toEqual(
      [],
    )
  })
})

describe("better-unocss/class-format with the default class aggregator function", () => {
  let run: FixtureRun

  beforeAll(() => {
    run = lint(
      { "probe.tsx": `export const Probe = () => <div className="${LONG_CLASSES}" />\n` },
      { rules: { "better-unocss/class-format": ["error", { printWidth: 100 }] } },
    )
  }, 60_000)

  it("wraps a template literal value in clsx(), imported from clsx", () => {
    expect(run.files["probe.tsx"]).toBe(`import { clsx } from "clsx"

export const Probe = () => (
  <div
    className={clsx(\`
      text-muted-foreground font-medium px-4 py-16 flex items-center justify-center min-h-dvh
      md:min-h-[calc(100dvh-4rem)]
    \`)}
  />
)
`)
  })
})
