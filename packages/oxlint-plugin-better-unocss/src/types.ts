import type { ESTree } from "@oxlint/plugins"

/**
 * Options selecting class strings besides those of class attributes, the JSX attributes with a
 * word of `CLASS_ATTRIBUTE_WORDS` in their names: their string values, the branches of conditional
 * or logical expressions set as their values, and the values of objects set as their values.
 */
export type ClassStringSelection = {
  /**
   * Names of functions joining classes the way clsx does, matched in any letter case: their
   * strings and array elements hold classes, and the keys of their objects, quoted or not, name
   * classes toggled by the values.
   */
  classAggregationUtils?: string[]

  /**
   * Names of functions building class variants the way `cva` from Class Variance Authority does,
   * matched in any letter case: their first argument holds base classes, and their configuration
   * object holds classes in the options of `variants` and in the `class` or `className` of
   * `compoundVariants` entries. Keys, `defaultVariants` and compound conditions name variants.
   */
  classVarianceUtils?: string[]

  /**
   * Name of the class type, the type marking values holding classes.
   */
  classType?: string
}

/**
 * Named import of the function joining classes at runtime, such as `clsx` from `clsx`. The
 * `class-format` rule wraps a class attribute value turned into a template literal in a call to
 * it, importing it into a file without a binding of that name.
 */
export type ClassAggregatorFn = {
  import: string
  from: string
}

export type ClassFormatOptions = ClassStringSelection & {
  classAggregatorFn?: ClassAggregatorFn

  /**
   * Line width for class strings, matching oxfmt's `printWidth`.
   */
  printWidth?: number
}

/**
 * Entry of the `no-restricted-classes` rule's `restrict` option: `pattern` is a regular expression
 * tested on each class.
 */
export type ClassRestriction = {
  pattern: string

  /**
   * Message reported for a class matching `pattern`, where `$0` stands for the text matched by
   * `pattern` and `$1` and up for its capture groups.
   */
  message: string
}

export type NoRestrictedClassesOptions = ClassStringSelection & {
  restrict?: ClassRestriction[]
}

/**
 * Callbacks of `createClassValueVisitor`: `onClassString` receives every class string,
 * `onBranching` every conditional expression and every `&&` or `||` expression set as a class
 * value, except a conditional expression choosing between two class strings in a value read the
 * way clsx reads it, and `onNonStringClassTypeValue` every part of a value typed with the class
 * type known to be of a kind other than a string.
 */
export type ClassValueHandlers = {
  onClassString?: (classString: ClassString) => void
  onBranching?: (node: ESTree.ConditionalExpression | ESTree.LogicalExpression) => void
  onNonStringClassTypeValue?: (node: ESTree.Node) => void
}

export type ClassString = {
  node:
    | ESTree.StringLiteral
    | ESTree.TemplateLiteral
    | ESTree.TaggedTemplateExpression
    | Extract<ESTree.Node, { type: "Identifier" }>

  /**
   * Position of the string: `attribute` for the direct value of a class attribute, `branch` for
   * a branch of a conditional or logical expression set as such a value, `key` for a key of an
   * object passed to a `classAggregationUtils` call, quoted, unquoted or computed, and `value` for
   * every other selected string.
   */
  placement: "attribute" | "branch" | "key" | "value"

  container?: ESTree.JSXExpressionContainer

  /**
   * Container of a class attribute value calling a `classAggregationUtils` function with the
   * class string as its only argument, as in `className={clsx("…")}`.
   */
  wrapper?: ESTree.JSXExpressionContainer

  /**
   * Tells whether the string makes up a computed key, written between brackets.
   */
  computed?: boolean

  /**
   * Object holding the string as a key.
   */
  object?: ESTree.ObjectExpression
}

export type ClassSegment = {
  start: number
  text: string
}

export type ClassToken = {
  value: string
  start: number
  end: number
}
