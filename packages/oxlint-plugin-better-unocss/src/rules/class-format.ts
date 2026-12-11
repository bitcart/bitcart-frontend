import type { ESTree, Fix, Range, Rule, Scope, Variable } from "@oxlint/plugins"

import { formatText, sortClassLists } from "#/_internal"
import {
  CLASS_STRING_SELECTION_SCHEMA,
  DEFAULT_CLASS_AGGREGATION_UTILS,
  DEFAULT_CLASS_AGGREGATOR_FN,
  DEFAULT_CLASS_TYPE,
} from "#/constants"
import type { ClassFormatOptions, ClassSegment, ClassString, ClassStringSelection } from "#/types"
import {
  createClassValueVisitor,
  findClassStrings,
  getClassSegments,
  getClassTokens,
  getClassUtilityProposal,
  hasBalancedGroups,
} from "#/utils"

/**
 * Rewrite of a class string. `needsAggregator` tells whether its text calls the class aggregator
 * function missing from the replaced source, `stripsAggregator` whether it replaces a call to it
 * with a bare string, and `stringToTemplate` whether it turns a string literal into a template
 * literal.
 */
type Rewrite = Fix & {
  classString: ClassString
  issues: string[]
  needsAggregator: boolean
  stripsAggregator: boolean
  stringToTemplate: boolean
}

/**
 * Classes of a class segment. In a template literal interpolating expressions, a class fragment
 * joined to an expression keeps its place, as `p-` in `p-${size}`: `head` holds the fragment joined
 * to the expression ending before the segment, and `tail` the one joined to the expression starting
 * after it. `classes` holds every other class in source order, and `sorted` the same classes in
 * UnoCSS order.
 */
type SegmentClasses = ClassSegment & {
  head?: string
  classes: string[]
  tail?: string
  sorted: string[]
}

type SegmentedClassString = {
  classString: ClassString
  segments: SegmentClasses[]
}

/**
 * Text replacing the region of a class string in the linted file, as `getRegion` delimits it.
 * `callsAggregator` tells whether the text calls the class aggregator function.
 */
type RegionText = {
  range: Range
  text: string
  callsAggregator: boolean
}

/**
 * Named value import of the class aggregator function from its module. The rewrites add or remove
 * calls only where the function's name refers to it, and the rule removes it once its rewrites
 * leave the function unused.
 */
type AggregatorImport = {
  declaration: ESTree.ImportDeclaration
  specifier: ESTree.ImportSpecifier
}

/**
 * Type-only named import of the class aggregator function from its module, along with the edits
 * turning it into a value import, applied by the fix of the first rewrite calling the function.
 */
type AggregatorTypeImport = {
  specifier: ESTree.ImportSpecifier
  fixes: Fix[]
}

const DEFAULT_PRINT_WIDTH = 80
const INDENT = "  "
const MAX_SETTLING_ROUNDS = 5

/**
 * Matches the name of a JavaScript or TypeScript file, the files formatted by oxfmt as a whole.
 * Oxlint also lints the scripts embedded in Vue, Svelte and Astro files, formatted by oxfmt as
 * part of the whole file.
 */
const SCRIPT_FILE_PATTERN = /\.[cm]?[jt]sx?$/

const ORDER_MESSAGE = "UnoCSS utilities are not ordered."

const getTemplateMessage = (aggregatorName: string): string =>
  `A class attribute takes a string, or a template literal wrapped with \`${aggregatorName}()\`.`

const getBlockedAggregatorMessage = (aggregatorName: string): string =>
  `Formatting this class attribute requires importing the \`${
    aggregatorName
  }\` class aggregator function, but this name is already in use in this module. ` +
  `Rename the existing \`${aggregatorName}\` binding to resolve the conflict.`

const getClassTypeMessage = (classType: string): string =>
  `\`${classType}\` must be a \`string\` type alias and is intended for class name strings only.`

const getSubstitutionMessage = (proposal: string): string =>
  `\`\${}\` substitutes a value into a class template literal. ${proposal}`

const COLLIDING_KEY_MESSAGE =
  "Another key of this object holds the same classes, and sorting them would make the keys " +
  "identical: merge their conditions into one key."

const LAYOUT_MESSAGE =
  "A class string fitting within the print width takes a single line, a longer one gets a line " +
  "per variant, without extra whitespace."

const getDuplicates = (classes: string[]): string[] => [
  ...new Set(classes.filter((className, index) => classes.indexOf(className) !== index)),
]

const isSameOrder = (classes: string[], otherClasses: string[]): boolean =>
  classes.length === otherClasses.length &&
  classes.every((className, index) => className === otherClasses[index])

const collapseVariantGroupWhitespace = (token: string): string =>
  token.replaceAll(/\s+/g, " ").replaceAll("( ", "(").replaceAll(" )", ")")

/**
 * Returns the classes of the segment at `index` among the segments of a class string, of which the
 * last one is at `last`, with `sorted` holding the classes in source order until they get sorted.
 */
const getSegmentClasses = (segment: ClassSegment, index: number, last: number): SegmentClasses => {
  const classes = getClassTokens(segment).map(({ value }) => collapseVariantGroupWhitespace(value))
  const head = index > 0 && /^\S/.test(segment.text) ? classes.shift() : undefined
  const tail = index < last && /\S$/.test(segment.text) ? classes.pop() : undefined

  return { ...segment, head, classes, tail, sorted: classes }
}

const segmentClassString = (text: string, classString: ClassString): SegmentedClassString => {
  const segments = getClassSegments(text, classString.node)
  const last = segments.length - 1

  return {
    classString,
    segments: segments.map((segment, index) => getSegmentClasses(segment, index, last)),
  }
}

const getClassSet = ({ segments }: SegmentedClassString): Set<string> =>
  new Set(segments.flatMap(({ head, classes, tail }) => [head ?? "", ...classes, tail ?? ""]))

/**
 * Tells whether two lists of class strings, found in two versions of the same source, hold the same
 * classes at each position, letting one stand for the other whatever their order and duplicates.
 */
const haveSameClasses = (
  classStrings: SegmentedClassString[],
  otherClassStrings: SegmentedClassString[],
): boolean =>
  classStrings.length === otherClassStrings.length &&
  classStrings.every((classString, index) => {
    const classes = getClassSet(classString)
    const otherClassString = otherClassStrings[index]
    const otherClasses = otherClassString && getClassSet(otherClassString)

    return (
      otherClasses?.size === classes.size && [...classes].every((name) => otherClasses.has(name))
    )
  })

/**
 * Sets apart the object keys holding the same classes as another key of their object, which
 * sorting would make identical, and drops class strings with a variant group split by an
 * interpolated expression.
 */
const partitionClassStrings = (
  classStrings: SegmentedClassString[],
): { formattable: SegmentedClassString[]; collidingKeys: SegmentedClassString[] } => {
  const balanced = classStrings.filter(({ segments }) => segments.every(hasBalancedGroups))

  //! JavaScript compares keys by value, and a string literal key holding an escape, as `\x20`,
  //! keeps its source through the rewrites.
  const getKeyId = ({ classString, segments }: SegmentedClassString) => {
    const { node } = classString

    const valueSegments =
      node.type === "Literal"
        ? [getSegmentClasses({ start: node.start, text: node.value }, 0, 0)]
        : segments

    return [...getClassSet({ classString, segments: valueSegments })].toSorted().join(" ")
  }

  const keysByObject = Map.groupBy(
    balanced.filter(({ classString }) => classString.object),
    ({ classString }) => classString.object,
  )

  const collidingKeys = new Set(
    [...keysByObject.values()].flatMap((keys) =>
      [...Map.groupBy(keys, getKeyId).values()].filter((group) => group.length > 1).flat(),
    ),
  )

  return {
    formattable: balanced.filter((classString) => !collidingKeys.has(classString)),
    collidingKeys: [...collidingKeys],
  }
}

const getImportedName = ({ imported }: ESTree.ImportSpecifier): string =>
  imported.type === "Identifier" ? imported.name : String(imported.value)

/**
 * Returns the edits turning `specifier`, a type-only import, into a value import. In a type-only
 * declaration, the `type` keyword moves from the declaration to its other specifiers. Returns
 * `undefined` when a comment separates that keyword from `import`.
 */
const getValueImportFixes = (
  text: string,
  declaration: ESTree.ImportDeclaration,
  specifier: ESTree.ImportSpecifier,
): Fix[] | undefined => {
  if (declaration.importKind !== "type") {
    return [{ range: [specifier.start, specifier.imported.start], text: "" }]
  } else {
    const keyword = /^(import\s+)type\b\s*/.exec(text.slice(declaration.start, specifier.start))
    const keywordStart = declaration.start + (keyword?.[1]?.length ?? 0)

    return keyword
      ? [
          { range: [keywordStart, declaration.start + keyword[0].length], text: "" },

          ...declaration.specifiers
            .filter((other) => other !== specifier)
            .map(({ start }): Fix => ({ range: [start, start], text: "type " })),
        ]
      : undefined
  }
}

/**
 * Returns the range of the source owned by a class string: the class attribute value holding
 * it, whole or as the only argument of a class aggregator call, a computed key with its brackets,
 * or else the string itself. Every rewrite of the class string stays within it, from a string
 * value to a call and back, or from a quoted key to a computed one.
 */
const getRegion = (text: string, classString: ClassString): Range => {
  const { wrapper, container, node, computed } = classString
  const start = text.lastIndexOf("[", node.start)
  const end = text.indexOf("]", node.end)
  const isBracketed = /^\s*$/.test(text.slice(start + 1, node.start) + text.slice(node.end, end))

  return computed && start >= 0 && end >= 0 && isBracketed
    ? [start, end + 1]
    : (wrapper ?? container ?? node).range
}

/**
 * Tells whether a class string is the only argument of a call to the class aggregator function
 * `aggregatorName` making up a class attribute value, letting the region of the class string hold
 * that call.
 */
const hasAggregatorWrapper = ({ wrapper }: ClassString, aggregatorName: string): boolean =>
  wrapper?.expression.type === "CallExpression" &&
  wrapper.expression.callee.type === "Identifier" &&
  wrapper.expression.callee.name === aggregatorName

/**
 * Tells whether a class string makes up a class attribute value with a call to the class
 * aggregator function `aggregatorName` around it, holding nothing else than whitespace and a
 * trailing comma, as `className={clsx("…")}`. The rule lays out such a value as it would lay out
 * the class string as the value itself.
 */
const isBareAggregatorValue = (
  text: string,
  classString: ClassString,
  aggregatorName: string,
): boolean => {
  const { node, wrapper } = classString
  const call = wrapper?.expression

  return (
    wrapper !== undefined &&
    call?.type === "CallExpression" &&
    hasAggregatorWrapper(classString, aggregatorName) &&
    /^\{\s*$/.test(text.slice(wrapper.start, call.start)) &&
    /^\(\s*$/.test(text.slice(call.callee.end, node.start)) &&
    /^\s*,?\s*\)$/.test(text.slice(node.end, call.end)) &&
    /^\s*\}$/.test(text.slice(call.end, wrapper.end))
  )
}

const stripAggregator = ({
  classString,
  segments,
}: SegmentedClassString): SegmentedClassString => ({
  classString: { ...classString, wrapper: undefined },
  segments,
})

const replaceRegions = (text: string, regionTexts: RegionText[]): string => {
  let replacedText = ""
  let offset = 0

  for (const regionText of regionTexts.toSorted((one, other) => one.range[0] - other.range[0])) {
    replacedText += text.slice(offset, regionText.range[0]) + regionText.text
    offset = regionText.range[1]
  }

  return replacedText + text.slice(offset)
}

/**
 * Tells whether classes taken from a string literal keep their meaning in template literal source,
 * which reads a backslash as an escape and a backtick or `${` as syntax.
 */
const canBeTemplate = (text: string): boolean => !/[`\\]|\$\{/.test(text)

/**
 * Tells whether classes taken from template literal source keep their meaning in a double-quoted
 * string: `"` ends it in JavaScript and in JSX alike, and JavaScript reads a backslash as an
 * escape.
 */
const canBeString = (text: string): boolean => !/["\\]/.test(text)

//* A JSX attribute string decodes HTML entities, as `&amp;` into `&`.
const HTML_ENTITY_PATTERN = /&(?:[a-z\d]+|#\d+|#x[\da-f]+);/i

const canBeAttributeString = (text: string): boolean =>
  canBeString(text) && !HTML_ENTITY_PATTERN.test(text)

const getVariant = (className: string): string => {
  let depth = 0
  let variantEnd = 0

  for (let index = 0; index < className.length; index++) {
    const char = className[index]

    if (char === "[" || char === "(") {
      depth++
    } else if (char === "]" || char === ")") {
      depth--
    } else if (char === ":" && depth === 0) variantEnd = index + 1
  }

  return className.slice(0, variantEnd)
}

const groupByVariant = (classes: string[]): string[][] => [
  ...Map.groupBy(classes, getVariant).values(),
]

const wrapByVariant = (classes: string[], width: number): string[] =>
  groupByVariant(classes).flatMap((group) => {
    const lines: string[] = []

    for (const className of group) {
      const line = lines.at(-1)

      if (line !== undefined && line.length + 1 + className.length <= width) {
        lines[lines.length - 1] = `${line} ${className}`
      } else lines.push(className)
    }

    return lines
  })

const getColumn = (text: string, offset: number): number =>
  offset - text.lastIndexOf("\n", offset - 1) - 1

const getLineIndent = (text: string, offset: number): string =>
  /^\s*/.exec(text.slice(offset - getColumn(text, offset), offset))?.[0] ?? ""

/**
 * Returns the length of the closing punctuation, such as `)}` or `,`, starting at `offset`. Every
 * formatter layout keeps this punctuation on the line of the string ending at `offset`, letting
 * the single-line check count it toward the print width.
 */
const getGluedLength = (text: string, offset: number): number => {
  let end = offset
  while (")]}>,;".includes(text[end] ?? " ")) end++

  return end - offset
}

const toMultilineTemplate = (
  text: string,
  classes: string[],
  offset: number,
  printWidth: number,
): string => {
  const indent = getLineIndent(text, offset)
  const contentIndent = indent + INDENT
  const lines = wrapByVariant(classes, printWidth - contentIndent.length)

  return ["`", ...lines.map((line) => contentIndent + line), `${indent}\``].join("\n")
}

/**
 * Returns the rewrite of a class string made of one segment, laid out at its position in `text`.
 * The rewrite puts the classes in UnoCSS order without duplicates:
 *
 * - on one line when the string fits within the print width, turning a template literal into
 *   a double-quoted string where `canBeString` allows it
 * - else in a template literal, the classes of each variant starting a new line, turning a string
 *   literal into one where `canBeTemplate` allows it
 * - wrapped in a call to the class aggregator function `aggregatorName` when the rewritten class
 *   attribute value is a template literal
 *
 * A class string making up a class attribute value with that call around it, as
 * `isBareAggregatorValue` tells, gets laid out as that value: a double-quoted string replacing
 * the call when it fits, else the call around a template literal.
 *
 * `keepsTemplate` rules out every single-line form, for a class string known not to fit on one
 * line in the layout given to it by oxfmt.
 *
 * `String.raw` templates, identifier keys and branches of conditional class attribute values
 * keep their form and get their classes reordered on one line. Other object keys keep their form
 * while they fit on one line, counting the colon after them, and a key too long for it becomes a
 * computed template literal, the classes of each variant starting a new line. String literals
 * with a source differing from their value, such as ones holding escapes or HTML entities, stay
 * untouched: the classes of their source can differ from the classes of their value.
 */
const formatSegment = (
  text: string,
  classString: ClassString,
  segment: SegmentClasses,
  printWidth: number,
  aggregatorName: string,
  keepsTemplate: boolean,
): Rewrite | undefined => {
  const { node, placement, container, wrapper } = classString

  //! oxc-parser leaves the HTML entities of a JSX attribute string undecoded in its `value`.
  const holdsEntity =
    node.type === "Literal" &&
    placement === "attribute" &&
    !container &&
    HTML_ENTITY_PATTERN.test(segment.text)

  if (node.type === "Literal" && (segment.text !== node.value || holdsEntity)) return undefined

  const classes = [...new Set(segment.sorted)]
  const duplicates = getDuplicates(segment.sorted)
  const singleLine = classes.join(" ")

  const aggregatorValue = isBareAggregatorValue(text, classString, aggregatorName)
    ? wrapper
    : undefined

  const slot = aggregatorValue ?? container ?? node
  const isKey = placement === "key"

  const width =
    getColumn(text, slot.start) +
    singleLine.length +
    2 +
    getGluedLength(text, slot.end) +
    (isKey ? 1 : 0)

  const fits = !keepsTemplate && (classes.length < 2 || width <= printWidth)
  const isAttribute = placement === "attribute"

  const fitsAsString =
    fits &&
    (isAttribute || aggregatorValue ? canBeAttributeString(singleLine) : canBeString(singleLine))

  const inAggregator = (template: string) =>
    container ? `${aggregatorName}(${template})` : `{${aggregatorName}(${template})}`

  let replacement: Pick<Rewrite, "range" | "text"> &
    Partial<Pick<Rewrite, "needsAggregator" | "stripsAggregator" | "stringToTemplate">> & {
      order: string[]
    }

  if (
    node.type === "TaggedTemplateExpression" ||
    node.type === "Identifier" ||
    placement === "branch" ||
    (node.type === "Literal" &&
      !(aggregatorValue && fitsAsString) &&
      (fits || !canBeTemplate(singleLine)))
  ) {
    const range: Range = [segment.start, segment.start + segment.text.length]
    replacement = { range, text: singleLine, order: classes }
  } else if (isKey) {
    const order = fits ? classes : groupByVariant(classes).flat()

    const template = fits
      ? `\`${singleLine}\``
      : toMultilineTemplate(text, order, node.start, printWidth)

    replacement = {
      range: node.range,
      text: classString.computed ? template : `[${template}]`,
      order,
      stringToTemplate: node.type === "Literal",
    }
  } else if (fitsAsString) {
    replacement = {
      range: slot.range,
      text: `"${singleLine}"`,
      order: classes,
      stripsAggregator: aggregatorValue !== undefined,
    }
  } else {
    const order = fits ? classes : groupByVariant(classes).flat()
    const stringToTemplate = node.type === "Literal"

    const template = fits
      ? `\`${singleLine}\``
      : toMultilineTemplate(text, order, slot.start, printWidth)

    if (aggregatorValue) {
      replacement = {
        range: aggregatorValue.range,
        text: `{${aggregatorName}(${template})}`,
        order,
        stringToTemplate,
      }
    } else {
      replacement = {
        range: node.range,
        text: isAttribute ? inAggregator(template) : template,
        order,
        needsAggregator: isAttribute,
        stringToTemplate,
      }
    }
  }

  const sourceClasses = [...new Set(segment.classes)]
  const issues: string[] = []

  if (!isSameOrder(sourceClasses, classes) && !isSameOrder(sourceClasses, replacement.order)) {
    issues.push(ORDER_MESSAGE)
  }

  if (duplicates.length) {
    issues.push(`Duplicate classes: ${duplicates.map((name) => `"${name}"`).join(", ")}.`)
  }

  if (isAttribute && node.type === "TemplateLiteral") {
    issues.push(getTemplateMessage(aggregatorName))
  }

  return {
    classString,
    range: replacement.range,
    text: replacement.text,
    issues: issues.length ? issues : [LAYOUT_MESSAGE],
    needsAggregator: replacement.needsAggregator ?? false,
    stripsAggregator: replacement.stripsAggregator ?? false,
    stringToTemplate: replacement.stringToTemplate ?? false,
  }
}

/**
 * Returns the rewrite of a template literal interpolating expressions. Each segment gets its
 * classes in UnoCSS order without duplicates, and the literal takes one line, keeping every class
 * between the same expressions and every class fragment joined to an expression in place.
 * Whitespace at a boundary with an expression shrinks to one space, and whitespace at either end
 * of the literal goes away. As a class attribute value, the literal gets wrapped in a call to the
 * class aggregator function `aggregatorName`.
 */
const formatInterpolated = (
  text: string,
  classString: ClassString,
  node: ESTree.TemplateLiteral,
  segments: SegmentClasses[],
  aggregatorName: string,
): Rewrite => {
  const issues = new Set<string>()
  const last = segments.length - 1

  const texts = segments.map((segment, index) => {
    const classes = [...new Set(segment.sorted)]
    const duplicates = getDuplicates(segment.sorted)
    const leading = index > 0 && /^\s/.test(segment.text) ? " " : ""
    const trailing = index < last && /\s$/.test(segment.text) ? " " : ""
    const items = [segment.head, ...classes, segment.tail].filter((item) => item !== undefined)

    if (!isSameOrder([...new Set(segment.classes)], classes)) {
      issues.add(ORDER_MESSAGE)
    }

    if (duplicates.length) {
      issues.add(`Duplicate classes: ${duplicates.map((name) => `"${name}"`).join(", ")}.`)
    }

    return items.length ? `${leading}${items.join(" ")}${trailing}` : leading || trailing
  })

  const quasis = texts.map((segmentText, index) => {
    const expression = node.expressions[index]

    return index < last && expression
      ? `${segmentText}\${${text.slice(expression.start, expression.end)}}`
      : segmentText
  })

  const template = `\`${quasis.join("")}\``
  const wrapsInAggregator = classString.placement === "attribute"
  if (wrapsInAggregator) issues.add(getTemplateMessage(aggregatorName))

  return {
    classString,
    range: node.range,
    text: wrapsInAggregator ? `${aggregatorName}(${template})` : template,
    issues: issues.size ? [...issues] : [LAYOUT_MESSAGE],
    needsAggregator: wrapsInAggregator,
    stripsAggregator: false,
    stringToTemplate: false,
  }
}

/**
 * Returns the rewrite of a class string laid out at its position in `text`, or `undefined` when
 * its source already matches it. `keepsTemplate` applies as in `formatSegment`.
 */
const getRewrite = (
  text: string,
  { classString, segments }: SegmentedClassString,
  printWidth: number,
  aggregatorName: string,
  keepsTemplate = false,
): Rewrite | undefined => {
  const [firstSegment] = segments

  const rewrite =
    classString.node.type === "TemplateLiteral" && segments.length > 1
      ? formatInterpolated(text, classString, classString.node, segments, aggregatorName)
      : firstSegment &&
        formatSegment(text, classString, firstSegment, printWidth, aggregatorName, keepsTemplate)

  return rewrite && text.slice(...rewrite.range) !== rewrite.text ? rewrite : undefined
}

export const classFormat: Rule = {
  meta: {
    type: "layout",
    fixable: "code",

    schema: [
      {
        type: "object",
        additionalProperties: false,

        properties: {
          ...CLASS_STRING_SELECTION_SCHEMA,

          classAggregatorFn: {
            type: "object",
            additionalProperties: false,
            required: ["import", "from"],
            properties: { import: { type: "string" }, from: { type: "string" } },
          },

          printWidth: { type: "integer", minimum: 0 },
        },
      },
    ],
  },

  create(context) {
    const {
      classAggregatorFn: aggregator = DEFAULT_CLASS_AGGREGATOR_FN,
      printWidth = DEFAULT_PRINT_WIDTH,
      ...selectionOptions
    } = (context.options[0] ?? {}) as ClassFormatOptions

    //* The rule recognizes the calls added by its rewrites as class aggregation calls.
    const selection: ClassStringSelection = {
      ...selectionOptions,

      classAggregationUtils: [
        ...(selectionOptions.classAggregationUtils ?? DEFAULT_CLASS_AGGREGATION_UTILS),
        aggregator.import,
      ],
    }

    const substitutionMessage = getSubstitutionMessage(getClassUtilityProposal(selectionOptions))

    const { sourceCode } = context
    const foundClassStrings: SegmentedClassString[] = []
    let classStrings: SegmentedClassString[] = []
    let foreignWrapperIndices = new Set<number>()
    const aggregatorReach = new Map<number, boolean>()
    let aggregatorSourceImport: ESTree.ImportDeclaration | undefined
    let lastImport: ESTree.ImportDeclaration | undefined
    let hasAggregatorBinding = false
    let aggregatorImport: AggregatorImport | undefined
    let aggregatorTypeImport: AggregatorTypeImport | undefined

    const sortSegments = (segmentedClassStrings: SegmentedClassString[]): void => {
      const unsorted = segmentedClassStrings
        .flatMap(({ segments }) => segments)
        .filter(({ classes }) => classes.length > 1)

      if (unsorted.length) {
        const sortedLists = sortClassLists(
          context,
          unsorted.map(({ classes }) => classes),
        )

        for (const [index, segment] of unsorted.entries()) {
          segment.sorted = sortedLists[index] ?? segment.classes
        }
      }
    }

    /**
     * Returns the class strings of `text`, another version of the linted file, with their classes
     * sorted, or `undefined` when `text` fails to parse.
     */
    const findSegmentedClassStrings = (text: string): SegmentedClassString[] | undefined => {
      const found = findClassStrings(context.filename, text, selection)

      const segmentedClassStrings =
        found &&
        partitionClassStrings(found.map((classString) => segmentClassString(text, classString)))
          .formattable

      if (segmentedClassStrings) sortSegments(segmentedClassStrings)

      return segmentedClassStrings
    }

    /**
     * Returns the variable named as the class aggregator function at a class string, or
     * `undefined` when that name is unbound there.
     */
    const resolveAggregatorName = ({ node }: ClassString): Variable | undefined => {
      let scope: Scope | null = sourceCode.getScope(node)
      let variable: Variable | undefined

      while (scope && !variable) {
        variable = scope.set.get(aggregator.import)
        scope = scope.upper
      }

      return variable
    }

    /**
     * Tells whether the class aggregator function's name is unbound at a class string, or refers
     * there to the named import of the function from its module, `aggregatorImport` or
     * `aggregatorTypeImport`.
     */
    const reachesAggregatorImport = (classString: ClassString): boolean =>
      resolveAggregatorName(classString)?.defs.every(
        ({ node }) =>
          node === aggregatorImport?.specifier || node === aggregatorTypeImport?.specifier,
      ) ?? true

    /**
     * Tells whether the class aggregator function's name refers at a class string to
     * `aggregatorImport`, the named value import of the function from its module.
     */
    const callsAggregatorImport = (classString: ClassString): boolean => {
      const definitions = resolveAggregatorName(classString)?.defs ?? []

      return (
        definitions.length > 0 &&
        definitions.every(({ node }) => node === aggregatorImport?.specifier)
      )
    }

    const reachesAggregatorAt = (index: number): boolean => {
      if (!aggregatorReach.has(index)) {
        const classString = classStrings[index]

        aggregatorReach.set(
          index,
          classString !== undefined && reachesAggregatorImport(classString.classString),
        )
      }

      return aggregatorReach.get(index) ?? false
    }

    /**
     * Tells whether `rewrite`, of the class string at `index`, calls the class aggregator function
     * where its name refers to another binding.
     */
    const isBlocked = (rewrite: Rewrite | undefined, index: number): boolean =>
      rewrite?.needsAggregator === true && !reachesAggregatorAt(index)

    /**
     * Returns the texts settling the regions of the class strings as oxfmt lays out the file, per
     * position in `classStrings`. A class string wraps and indents by its position, and oxfmt
     * moves that position while laying out the surrounding code, as when a wrapped `className`
     * breaks the attributes of its JSX element onto separate lines. Each round formats the file
     * with the region texts settled in earlier rounds, computes the rewrites on the formatted
     * text, and copies the rewritten regions into the linted file, until the formatted text needs
     * no rewrite or `MAX_SETTLING_ROUNDS` runs out. A lint fix followed by oxfmt then leaves the
     * file needing neither.
     *
     * `templateIndices` holds the positions of class strings turned from a string literal into a
     * template literal in an earlier round, for not fitting where oxfmt laid the string out. They
     * keep a multiline template in later rounds: turned back into a string, they would return to
     * that layout, as oxfmt keeps the only string attribute of a JSX element on the line of its
     * tag.
     *
     * A class string with a blocked rewrite, as told by `isBlocked`, joins `blockedIndices` and
     * keeps its source from then on.
     *
     * Returns `undefined` when oxfmt leaves the file unformatted or the formatted text fails to
     * hold the same class strings.
     */
    const settleRegions = (
      blockedIndices: Set<number>,
      regionTexts = new Map<number, RegionText>(),
      round = 1,
      templateIndices = new Set<number>(),
    ): Map<number, RegionText> | undefined => {
      const formattedText = formatText(
        context,
        replaceRegions(sourceCode.text, [...regionTexts.values()]),
      )

      const formattedClassStrings =
        formattedText === sourceCode.text
          ? classStrings
          : formattedText &&
            findSegmentedClassStrings(formattedText)?.map((classString, index) =>
              foreignWrapperIndices.has(index) ? stripAggregator(classString) : classString,
            )

      if (
        formattedText === undefined ||
        !formattedClassStrings ||
        !haveSameClasses(classStrings, formattedClassStrings)
      ) {
        return undefined
      } else {
        const rewrites = formattedClassStrings.map((classString, index) => {
          const rewrite = getRewrite(
            formattedText,
            classString,
            printWidth,
            aggregator.import,
            templateIndices.has(index),
          )

          if (isBlocked(rewrite, index)) blockedIndices.add(index)

          return blockedIndices.has(index) ? undefined : rewrite
        })

        const hasBlockedRegion = [...regionTexts.keys()].some((index) => blockedIndices.has(index))

        if (rewrites.every((rewrite) => !rewrite) && !hasBlockedRegion) {
          return regionTexts
        } else {
          const nextRegionTexts = new Map(regionTexts)
          const nextTemplateIndices = new Set(templateIndices)

          for (const index of blockedIndices) nextRegionTexts.delete(index)

          for (const [index, rewrite] of rewrites.entries()) {
            const classString = classStrings[index]

            if (rewrite && classString) {
              const [start, end] = getRegion(formattedText, rewrite.classString)
              if (rewrite.stringToTemplate) nextTemplateIndices.add(index)

              nextRegionTexts.set(index, {
                range: getRegion(sourceCode.text, classString.classString),

                text:
                  formattedText.slice(start, rewrite.range[0]) +
                  rewrite.text +
                  formattedText.slice(rewrite.range[1], end),

                callsAggregator:
                  (hasAggregatorWrapper(rewrite.classString, aggregator.import) &&
                    !rewrite.stripsAggregator) ||
                  rewrite.needsAggregator,
              })
            }
          }

          return round < MAX_SETTLING_ROUNDS
            ? settleRegions(blockedIndices, nextRegionTexts, round + 1, nextTemplateIndices)
            : nextRegionTexts
        }
      }
    }

    /**
     * Returns the rewrites of the class strings in the linted file, along with the class strings
     * with a blocked rewrite, as told by `isBlocked`. For a JavaScript or TypeScript file, each
     * rewrite replaces the region of a class string with its settled text, carrying the issues
     * found at its position in the linted file, or the layout issue when only oxfmt's layout calls
     * for it. Other files, and files left unformatted by oxfmt, get the rewrites laid out at the
     * positions of the linted file.
     */
    const getRewrites = (): { rewrites: Rewrite[]; blocked: ClassString[] } => {
      const { text } = sourceCode

      const sourceRewrites = classStrings.map((classString) =>
        getRewrite(text, classString, printWidth, aggregator.import),
      )

      const settledBlockedIndices = new Set<number>()

      const regionTexts = SCRIPT_FILE_PATTERN.test(context.filename)
        ? settleRegions(settledBlockedIndices)
        : undefined

      const blockedIndices = regionTexts
        ? settledBlockedIndices
        : new Set(
            [...sourceRewrites.keys()].filter((index) => isBlocked(sourceRewrites[index], index)),
          )

      const rewrites = regionTexts
        ? [...regionTexts].flatMap(([index, { range, text: regionText, callsAggregator }]) => {
            const classString = classStrings[index]

            const hadAggregator =
              classString !== undefined &&
              hasAggregatorWrapper(classString.classString, aggregator.import)

            return classString && text.slice(...range) !== regionText
              ? [
                  {
                    classString: classString.classString,
                    range,
                    text: regionText,
                    issues: sourceRewrites[index]?.issues ?? [LAYOUT_MESSAGE],
                    needsAggregator: callsAggregator && !hadAggregator,
                    stripsAggregator: !callsAggregator && hadAggregator,
                    stringToTemplate: false,
                  },
                ]
              : []
          })
        : sourceRewrites.filter(
            (rewrite, index): rewrite is Rewrite =>
              rewrite !== undefined && !blockedIndices.has(index),
          )

      const blocked = [...blockedIndices].flatMap((index) => {
        const classString = classStrings[index]

        return classString ? [classString.classString] : []
      })

      return { rewrites, blocked }
    }

    const classValueVisitor = createClassValueVisitor(selection, {
      onClassString: (classString) => {
        foundClassStrings.push(segmentClassString(sourceCode.text, classString))

        if (classString.node.type === "TemplateLiteral") {
          for (const expression of classString.node.expressions) {
            context.report({ node: expression, message: substitutionMessage })
          }
        }
      },

      onNonStringClassTypeValue: (node) => {
        context.report({
          node,
          message: getClassTypeMessage(selection.classType ?? DEFAULT_CLASS_TYPE),
        })
      },
    })

    /**
     * Returns the fix importing the class aggregator function: as a named specifier of an import
     * from its module, else in a new import after the last import, after the directives opening
     * the file, such as `"use client"`, or at the start of the file.
     */
    const getAggregatorImportFix = (program: ESTree.Program): Fix => {
      const specifiers = aggregatorSourceImport?.specifiers ?? []
      const lastNamedSpecifier = specifiers.findLast(({ type }) => type === "ImportSpecifier")
      const [defaultSpecifier] = specifiers
      const importText = `import { ${aggregator.import} } from "${aggregator.from}"`
      const lastDirective = program.body.findLast((statement) => "directive" in statement)

      if (lastNamedSpecifier) {
        const { end } = lastNamedSpecifier

        return { range: [end, end], text: `, ${aggregator.import}` }
      } else if (defaultSpecifier?.type === "ImportDefaultSpecifier" && specifiers.length === 1) {
        const { end } = defaultSpecifier

        return { range: [end, end], text: `, { ${aggregator.import} }` }
      } else if (lastImport) {
        return { range: [lastImport.end, lastImport.end], text: `\n${importText}` }
      } else if (lastDirective) {
        return { range: [lastDirective.end, lastDirective.end], text: `\n\n${importText}` }
      } else return { range: [0, 0], text: `${importText}\n\n` }
    }

    /**
     * Tells whether the rewrites leave the imported class aggregator function unused: each
     * reference to it lies in a rewrite replacing a call to it with a string, and no rewrite adds
     * a call. An import unused before the rewrites is left to `no-unused-vars`.
     */
    const dropsAggregatorImport = (
      { specifier }: AggregatorImport,
      rewrites: Rewrite[],
    ): boolean => {
      const references = rewrites.some(({ stripsAggregator }) => stripsAggregator)
        ? (sourceCode.getDeclaredVariables(specifier)[0]?.references ?? [])
        : []

      return (
        references.length > 0 &&
        !rewrites.some(({ needsAggregator }) => needsAggregator) &&
        references.every(({ identifier }) =>
          rewrites.some(
            ({ stripsAggregator, range }) =>
              stripsAggregator && range[0] <= identifier.start && identifier.end <= range[1],
          ),
        )
      )
    }

    /**
     * Returns the fix removing the specifier of the class aggregator function, along with its
     * import declaration and the line break ending it when the declaration imports nothing else.
     */
    const getAggregatorImportRemovalFix = ({ declaration, specifier }: AggregatorImport): Fix => {
      const { text } = sourceCode
      const index = declaration.specifiers.indexOf(specifier)
      const previous = declaration.specifiers[index - 1]
      const next = declaration.specifiers[index + 1]

      if (next) {
        return { range: [specifier.start, next.start], text: "" }
      } else if (previous?.type === "ImportSpecifier") {
        return { range: [previous.end, specifier.end], text: "" }
      } else if (previous) {
        const closingBrace = sourceCode.getTokenAfter(specifier, ({ value }) => value === "}")

        return { range: [previous.end, closingBrace?.end ?? specifier.end], text: "" }
      } else {
        const end = text[declaration.end] === "\n" ? declaration.end + 1 : declaration.end

        return { range: [declaration.start, end], text: "" }
      }
    }

    return {
      ImportDeclaration(node: ESTree.ImportDeclaration): void {
        lastImport = node
        const specifier = node.specifiers.find(({ local }) => local.name === aggregator.import)

        const isAggregatorSpecifier =
          specifier?.type === "ImportSpecifier" &&
          node.source.value === aggregator.from &&
          getImportedName(specifier) === aggregator.import

        if (
          isAggregatorSpecifier &&
          (node.importKind === "type" || specifier.importKind === "type")
        ) {
          const fixes = getValueImportFixes(sourceCode.text, node, specifier)
          if (fixes) aggregatorTypeImport = { specifier, fixes }
        } else if (isAggregatorSpecifier) aggregatorImport = { declaration: node, specifier }

        if (node.importKind !== "type") {
          if (specifier) hasAggregatorBinding = true
          if (node.source.value === aggregator.from) aggregatorSourceImport = node
        }
      },

      ...classValueVisitor,

      "Program:exit"(program: ESTree.Program): void {
        const { formattable, collidingKeys } = partitionClassStrings(foundClassStrings)

        foreignWrapperIndices = new Set(
          [...formattable.keys()].filter((index) => {
            const { classString } = formattable[index]

            return (
              hasAggregatorWrapper(classString, aggregator.import) &&
              !callsAggregatorImport(classString)
            )
          }),
        )

        classStrings = formattable.map((classString, index) =>
          foreignWrapperIndices.has(index) ? stripAggregator(classString) : classString,
        )

        for (const { classString } of collidingKeys) {
          context.report({ node: classString.node, message: COLLIDING_KEY_MESSAGE })
        }

        if (!classStrings.length) return void 0

        sortSegments(classStrings)

        const { rewrites, blocked } = getRewrites()

        for (const { node } of blocked) {
          context.report({ node, message: getBlockedAggregatorMessage(aggregator.import) })
        }

        const ordered = rewrites.toSorted((rewrite, other) => rewrite.range[0] - other.range[0])

        let carrier: Rewrite | undefined
        let aggregatorImportFixes: Fix[] = []
        let aggregatorImportNote = ""
        const firstCall = ordered.find(({ needsAggregator }) => needsAggregator)

        if (aggregatorTypeImport && firstCall) {
          carrier = firstCall
          aggregatorImportFixes = aggregatorTypeImport.fixes

          aggregatorImportNote = ` Its fix also turns the \`${aggregator.import}\` type import into a value import.`
        } else if (!hasAggregatorBinding) {
          carrier = firstCall
          aggregatorImportFixes = carrier ? [getAggregatorImportFix(program)] : []
        } else if (aggregatorImport && dropsAggregatorImport(aggregatorImport, ordered)) {
          carrier = ordered.findLast(({ stripsAggregator }) => stripsAggregator)
          aggregatorImportFixes = [getAggregatorImportRemovalFix(aggregatorImport)]

          aggregatorImportNote = ` Its fix also removes the \`${aggregator.import}\` import, unused afterwards.`
        }

        const carried = new Set<Rewrite>()

        //! Oxlint merges the edits of a fix into one span and applies one fix per overlapping
        //! span: the fix changing the class aggregator import also carries every rewrite inside
        //! its span.
        if (carrier && aggregatorImportFixes.length) {
          let spanStart = Math.min(...aggregatorImportFixes.map(({ range }) => range[0]))
          let spanEnd = Math.max(...aggregatorImportFixes.map(({ range }) => range[1]))
          let grew = true

          while (grew) {
            grew = false

            for (const rewrite of ordered) {
              const [start, end] = rewrite.range
              const overlaps = start <= spanEnd && end >= spanStart

              if (!carried.has(rewrite) && (rewrite === carrier || overlaps)) {
                carried.add(rewrite)
                spanStart = Math.min(spanStart, start)
                spanEnd = Math.max(spanEnd, end)
                grew = true
              }
            }
          }
        }

        const report = (rewrite: Rewrite, fixes: Fix[], note = ""): void => {
          context.report({
            node: rewrite.classString.node,
            message: `${rewrite.issues.join(" ")}${note}`,
            fix: (fixer) => fixes.map(({ range, text }) => fixer.replaceTextRange(range, text)),
          })
        }

        for (const rewrite of ordered) {
          if (rewrite === carrier && aggregatorImportFixes.length) {
            const fixes = [...aggregatorImportFixes, ...carried].toSorted(
              (fix, other) => fix.range[0] - other.range[0],
            )

            const others = carried.size - 1
            const othersNote = others ? ` Its fix also formats ${others} other class strings.` : ""

            report(rewrite, fixes, `${othersNote}${aggregatorImportNote}`)
          } else if (!carried.has(rewrite)) report(rewrite, [rewrite])
        }
      },
    }
  },
}
