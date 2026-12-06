# Bitcart Better UnoCSS

Oxlint plugin formatting UnoCSS class strings and reporting conflicting, restricted or dynamic classes.

## Rules

| Rule                                      | Fixable | Reports                                                                                                                                       |
| ----------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `better-unocss/class-format`              | Yes     | Classes out of UnoCSS order, duplicate classes, class strings laid out unlike oxfmt's layout, and values of the class type other than strings |
| `better-unocss/no-conflicting-classes`    | No      | Classes of one class string setting the same CSS properties, such as `p-2 p-4`                                                                |
| `better-unocss/no-restricted-classes`     | No      | Classes matching a configured pattern                                                                                                         |
| `better-unocss/no-expression-branching`   | No      | `?:`, `&&` and `\|\|` expressions set as class values, but `??`, and `?:` between class strings in a call                                     |
| `better-unocss/no-substitution-templates` | No      | `${}` substitutions in class template literals                                                                                                |

## Configuration

Register the plugin and its rules in `oxlint.config.ts`. The plugin takes `oxlint`, `oxfmt` and `unocss` as peer dependencies.

```typescript
import { defineConfig } from "oxlint"

const CLASS_STRING_SELECTION = {
  classAggregationUtils: ["cn"],
}

export default defineConfig({
  jsPlugins: ["@bitcart/oxlint-plugin-better-unocss"],
  settings: { unocss: { configPath: "uno.config.ts" } },

  rules: {
    "better-unocss/class-format": [
      "error",

      {
        ...CLASS_STRING_SELECTION,
        classAggregatorFn: { import: "cn", from: "@/utils" },
        printWidth: 100,
      },
    ],

    "better-unocss/no-conflicting-classes": ["error", CLASS_STRING_SELECTION],
    "better-unocss/no-expression-branching": ["error", CLASS_STRING_SELECTION],

    "better-unocss/no-restricted-classes": [
      "error",

      {
        ...CLASS_STRING_SELECTION,
        restrict: [{ pattern: "^text-primary$", message: '"$0" is too dark on dark surfaces.' }],
      },
    ],

    "better-unocss/no-substitution-templates": ["error", CLASS_STRING_SELECTION],
  },
})
```

### Class strings

Every rule reads the same class strings:

- Values of class attributes: JSX attributes holding `class`, `classes`, `classname` or `classnames` as a separate word of their name, in any letter case, such as `className`, `classNames` or `linkClassName`. Object values of such attributes hold classes too.
- Arguments of class aggregation utilities, read the way clsx reads them: strings, array elements, object keys, whether quoted, unquoted or computed from a string or template literal, and both branches of a `?:` choosing between two class strings. Object values are conditions.
- Base classes of class variance utilities, read the way `cva` reads them, along with the options of `variants` and the `class` or `className` of `compoundVariants` entries.
- Values typed with the class type (`classType`), where it annotates a variable, follows `satisfies` or annotates a function's return type. Oxlint passes JS plugins an empty `parserServices`, and the rules trust the class type to be a `string` alias: string values hold classes, and `class-format` reports values of other kinds. The class type reaches parts of a value through:
  - object types and interfaces, by member name or index signature. A property declared by name in one part of an intersection or interface keeps its declared type: `label` in `Record<string, ClassName> & { label: string }` stays untouched
  - `Record` and mapped types: on the string literal keys of the key type, on every key for `string`, and on every key for a key type unknown in the file, such as `keyof` or an imported type, unless another part of the type admits properties
  - unions: a part holds classes only where every member able to hold the value marks it. The kind of the value, its literals and missing required properties rule members out: `{ kind: "text", value: "…" }` typed `{ kind: "classes"; value: ClassName } | { kind: "text"; value: string }` keeps its `value`. The class type holds a value of a kind other than a string only where no other member may hold it: `["p-2"]` typed `ClassName | ClassName[]` holds classes through `ClassName[]`, while `false` typed `ClassName | number` reaches the class type and gets reported
  - arrays, intersections, function types, `readonly`, `Partial`, `Readonly`, `Required` and `NonNullable`
  - type aliases, interfaces and type parameters of the file, each name resolved in its innermost declaring scope. A name stands for the class type where it is a named import of it, renamed or not, or matches `classType`, unless that scope declares it as an interface, a class, an enum, or an alias or type parameter of an object, array, function, number or boolean type. Type aliases imported from other modules mark nothing

### Options

Each rule takes the class string selection options:

| Option                  | Default                  | Meaning                                                     |
| ----------------------- | ------------------------ | ----------------------------------------------------------- |
| `classAggregationUtils` | `["clsx", "classnames"]` | Names of functions joining classes the way clsx does        |
| `classVarianceUtils`    | `["cva"]`                | Names of functions building class variants the way cva does |
| `classType`             | `"ClassName"`            | Name of the type marking values holding classes             |

`class-format` also takes:

| Option              | Default                            | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `classAggregatorFn` | `{ import: "clsx", from: "clsx" }` | Named import of the function wrapping a class attribute value turned into a template literal, added to a file without a binding of that name. A type-only import of it from that module turns into a value import. The rule adds or removes a call only where that name refers to the named import from that module: elsewhere, a call keeps its place, and a class string calling for one keeps its source and gets a report asking to rename the binding |
| `printWidth`        | `80`                               | Line width for class strings, matching oxfmt's `printWidth`                                                                                                                                                                                                                                                                                                                                                                                                |

`no-restricted-classes` also takes `restrict`, a list of `{ pattern, message }` entries. `pattern` is a regular expression tested on each class, and `message` may refer to the matched text as `$0` and to capture groups as `$1` and up.

The package exports the option types for typing a config: `ClassStringSelection`, `ClassFormatOptions` with `ClassAggregatorFn`, and `NoRestrictedClassesOptions` with `ClassRestriction`.

The `unocss.configPath` setting points at the UnoCSS config, resolved from the working directory. Without it, the plugin uses the nearest `uno.config` or `unocss.config` found in the directory of the linted file or its ancestors.

## How it works

- **Worker:** the rules run synchronously, while UnoCSS and oxfmt work asynchronously. A worker thread started through synckit loads the UnoCSS config once per config path, and the rules call it for sorting, conflict checks and formatting.
- **Order:** classes follow UnoCSS's own order (variant count, then rule index), alphabetically in English for ties. A variant group, such as `sm:(p-2 m-1)`, stays whole and takes the position of its first class in that order. Classes unknown to UnoCSS come first, alphabetically in English as well.
- **Layout:** a class string fitting within `printWidth` takes one line, a longer one becomes a template literal with a line per variant. An object key keeps its form while it fits on one line, and a longer one becomes a computed template literal, as in ``[`…`]: isActive``. To place each class string where oxfmt puts it, `class-format` formats the file in memory with oxfmt and the nearest oxfmt config, then lays the strings out at their formatted positions, repeating until the layout settles. A single fix followed by oxfmt then leaves nothing to fix, which keeps format on save to one pass.
- **Disable comments:** `no-conflicting-classes` and `no-restricted-classes` underline the class itself. When an `oxlint-disable-next-line` comment above the class string, its attribute or its JSX tag disables the rule, the report starts at that construct, keeping the comment in effect after `class-format` moves the class to another line.

Known limits: oxfmt reads `.editorconfig`, the plugin does not. The worker caches oxfmt and UnoCSS configs for its lifetime, which calls for a language server restart after editing them.

## Architecture

### Dependency graph

![Dependency graph visualization](graphviz.svg "Dependency graph visualization")
