import type { Context, ESTree, LineColumn } from "@oxlint/plugins"
import { parseSync, Visitor, type VisitorObject } from "oxc-parser"

import { expandVariantGroups } from "#/_internal"
import {
  CLASS_ATTRIBUTE_WORDS,
  DEFAULT_CLASS_AGGREGATION_UTILS,
  DEFAULT_CLASS_TYPE,
  DEFAULT_CLASS_VARIANCE_UTILS,
} from "#/constants"
import type {
  ClassSegment,
  ClassString,
  ClassStringSelection,
  ClassToken,
  ClassValueHandlers,
} from "#/types"

import {
  getLiteralValue,
  isNullishType,
  isStringLiteral,
  isStringRaw,
  unwrapTsExpression,
} from "./ast"
import { createTypeScopes, PASS_THROUGH_TYPES } from "./type-scopes"

/**
 * Keys admitted by a key type: the string literals listed by it, every string for `"every"`, as
 * with `string`, or keys unknown in the file for `"unknown"`, as those of `keyof`, of a type
 * parameter or of an imported type.
 */
type AdmittedKeys = Set<string> | "every" | "unknown"

/**
 * Class strings, branching values and values of the class type other than strings, selected
 * through one member of a union, by start offset.
 */
type MemberSelection = {
  classStrings: Map<number, ClassString>
  branchings: Map<number, ESTree.ConditionalExpression | ESTree.LogicalExpression>
  nonStringValues: Map<number, ESTree.Node>
}

/**
 * State of a walk through the type of a value: the type aliases and interfaces resolved so far,
 * ending reference cycles, whether other parts of the type admit properties of the value too, as
 * `addKeyedValues` reads it, and the names of the properties declared by name in those parts,
 * which keep the types declared there.
 */
type TypeWalk = {
  expanded: ReadonlySet<ESTree.Node>
  keysElsewhere: boolean
  namedElsewhere: ReadonlySet<string>
}

const NEW_WALK: TypeWalk = { expanded: new Set(), keysElsewhere: false, namedElsewhere: new Set() }

type ValueKind = "object" | "array" | "function" | "string" | "number" | "boolean"

/**
 * Values taken by the class type in `mayHold`: strings and values of a kind unknown in the file
 * for `"string"`, every value for `"any"`.
 */
type ClassTypeKinds = "string" | "any"

//* Kinds of the values held by primitive types, `null` for types holding none of the kinds told
//* by `getValueKind`.
const PRIMITIVE_KINDS: Partial<Record<ESTree.TSType["type"], ValueKind | null>> = {
  TSBigIntKeyword: null,
  TSBooleanKeyword: "boolean",
  TSNumberKeyword: "number",
  TSStringKeyword: "string",
  TSSymbolKeyword: null,
  TSTemplateLiteralType: "string",
}

/**
 * Returns the kind of an expression, or `undefined` where the file does not tell it, as for
 * identifiers and calls.
 */
const getValueKind = (value: ESTree.Node): ValueKind | undefined => {
  const literal = getLiteralValue(value)

  if (value.type === "ObjectExpression") {
    return "object"
  } else if (value.type === "ArrayExpression") {
    return "array"
  } else if (value.type === "ArrowFunctionExpression" || value.type === "FunctionExpression") {
    return "function"
  } else if (typeof literal === "number") {
    return "number"
  } else if (typeof literal === "boolean") {
    return "boolean"
  } else if (
    typeof literal === "string" ||
    value.type === "TemplateLiteral" ||
    (value.type === "TaggedTemplateExpression" && isStringRaw(value.tag))
  ) {
    return "string"
  } else return undefined
}

/**
 * Returns the parts of a value known to be of a kind other than a string: the value itself, or
 * the branches of a conditional expression and the right operand of a logical expression, each a
 * possible result.
 */
const getNonStringParts = (node: ESTree.Node): ESTree.Node[] => {
  const value = unwrapTsExpression(node)
  const kind = getValueKind(value)

  if (value.type === "ConditionalExpression") {
    return [value.consequent, value.alternate].flatMap(getNonStringParts)
  } else if (value.type === "LogicalExpression") {
    return getNonStringParts(value.right)
  } else return kind === undefined || kind === "string" ? [] : [value]
}

/**
 * Tells whether a JSX attribute name holds one of `CLASS_ATTRIBUTE_WORDS` as a separate word,
 * splitting the name at camelCase boundaries and at every character other than a letter:
 * names like `linkClassName`, `URLClassNames` and `data-classes` qualify,
 * while names like `classification` and `subclass` do not.
 */
const isClassAttribute = (name: string): boolean =>
  name
    .split(/[^A-Za-z]+|(?<=[a-z])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/)
    .some((word) => CLASS_ATTRIBUTE_WORDS.includes(word.toLowerCase()))

/**
 * Returns the name of a property, property signature or method signature whose key is an
 * identifier or a string literal, or `undefined` for a computed key.
 */
const getPropertyName = ({
  computed,
  key,
}: ESTree.ObjectProperty | ESTree.TSPropertySignature | ESTree.TSMethodSignature):
  | string
  | undefined => {
  if (!computed && key.type === "Identifier") {
    return key.name
  } else if (!computed && isStringLiteral(key)) {
    return key.value
  } else return undefined
}

/**
 * Returns the properties of `node` when it is an object literal, without its spread elements.
 */
const getProperties = (node: ESTree.Node | null | undefined): ESTree.ObjectProperty[] => {
  const value = node && unwrapTsExpression(node)

  return value?.type === "ObjectExpression"
    ? value.properties.filter(
        (property): property is ESTree.ObjectProperty => property.type === "Property",
      )
    : []
}

/**
 * Returns a visitor calling `handlers` on the class values of a file: the values of class
 * attributes, the class values of `classAggregationUtils` and `classVarianceUtils` calls, and the
 * values typed with `classType`, as their `ClassStringSelection` docs describe them.
 */
export const createClassValueVisitor = (
  selection: ClassStringSelection,
  { onClassString, onBranching, onNonStringClassTypeValue }: ClassValueHandlers,
) => {
  const getNames = (names: string[]) => new Set(names.map((name) => name.toLowerCase()))

  const classAggregationUtils = getNames(
    selection.classAggregationUtils ?? DEFAULT_CLASS_AGGREGATION_UTILS,
  )

  const classVarianceUtils = getNames(selection.classVarianceUtils ?? DEFAULT_CLASS_VARIANCE_UTILS)

  const { bindStatements, bindTypeParameters, resolveTypeName } = createTypeScopes(
    selection.classType ?? DEFAULT_CLASS_TYPE,
  )

  const visitedStarts = new Set<number>()
  const branchingStarts = new Set<number>()
  const nonStringStarts = new Set<number>()

  //* Selection made through the union member read at the moment, held back from the handlers.
  let memberSelection: MemberSelection | undefined

  const addClassString = (classString: ClassString): void => {
    const { start } = classString.node

    if (memberSelection) {
      memberSelection.classStrings.set(start, classString)
    } else if (!visitedStarts.has(start)) {
      visitedStarts.add(start)
      onClassString?.(classString)
    }
  }

  const addBranching = (value: ESTree.ConditionalExpression | ESTree.LogicalExpression): void => {
    if (memberSelection) {
      memberSelection.branchings.set(value.start, value)
    } else if (!branchingStarts.has(value.start)) {
      branchingStarts.add(value.start)
      onBranching?.(value)
    }
  }

  const addNonStringValue = (value: ESTree.Node): void => {
    if (memberSelection) {
      memberSelection.nonStringValues.set(value.start, value)
    } else if (!nonStringStarts.has(value.start)) {
      nonStringStarts.add(value.start)
      onNonStringClassTypeValue?.(value)
    }
  }

  /**
   * Returns the class strings, branching values and values of the class type other than strings
   * selected by `read`, held back from the handlers.
   */
  const selectApart = (read: () => void): MemberSelection => {
    const outerSelection = memberSelection

    const selected: MemberSelection = {
      classStrings: new Map(),
      branchings: new Map(),
      nonStringValues: new Map(),
    }

    memberSelection = selected
    read()
    memberSelection = outerSelection

    return selected
  }

  /**
   * Calls `add` on the entries of the first of `selections` present in every one of them.
   */
  const addShared = <T>(selections: Map<number, T>[], add: (entry: T) => void): void => {
    const [first, ...others] = selections

    for (const [start, entry] of first ?? []) {
      if (others.every((other) => other.has(start))) add(entry)
    }
  }

  const isCallTo = (names: Set<string>, callee: ESTree.Node): boolean =>
    callee.type === "Identifier" && names.has(callee.name.toLowerCase())

  const addPossibleLiteral = (
    node: ESTree.Node,
    placement: ClassString["placement"],
    extra: Pick<ClassString, "container" | "wrapper" | "computed" | "object"> = {},
  ): void => {
    const isClassString =
      isStringLiteral(node) ||
      node.type === "TemplateLiteral" ||
      (node.type === "TaggedTemplateExpression" &&
        isStringRaw(node.tag) &&
        node.quasi.expressions.length === 0) ||
      (node.type === "Identifier" && placement === "key" && !extra.computed)

    if (isClassString) addClassString({ node, placement, ...extra })
  }

  /**
   * Calls `onBranching` with a class value branching between classes: a conditional expression,
   * or an `&&` or `||` expression. A `??` expression falls back on a value instead, and gets its
   * operands checked as class values, as does every expression interpolated into a template
   * literal.
   */
  const checkBranching = (node: ESTree.Node): void => {
    const value = unwrapTsExpression(node)

    if (
      value.type === "ConditionalExpression" ||
      (value.type === "LogicalExpression" && value.operator !== "??")
    ) {
      addBranching(value)
    } else if (value.type === "LogicalExpression") {
      checkBranching(value.left)
      checkBranching(value.right)
    } else if (value.type === "TemplateLiteral") {
      for (const expression of value.expressions) checkBranching(expression)
    }
  }

  /**
   * Tells whether a conditional expression chooses between two class strings, the one branching
   * allowed in the values read the way clsx reads them: each branch stays a class string of its
   * own, while a falsy branch or a nested condition calls for an object key or a variant.
   */
  const isClassChoice = ({ consequent, alternate }: ESTree.ConditionalExpression): boolean =>
    [consequent, alternate].every((branch) => {
      const value = unwrapTsExpression(branch)

      return isStringLiteral(value) || value.type === "TemplateLiteral"
    })

  /**
   * Returns the arguments of the return statements in a statement, through blocks and control
   * flow, without entering nested functions.
   */
  const getReturnedValues = (statement: ESTree.Node | null | undefined): ESTree.Node[] => {
    if (statement?.type === "ReturnStatement") {
      return statement.argument ? [statement.argument] : []
    } else if (statement?.type === "BlockStatement") {
      return statement.body.flatMap(getReturnedValues)
    } else if (statement?.type === "IfStatement") {
      return [statement.consequent, statement.alternate].flatMap(getReturnedValues)
    } else if (statement?.type === "SwitchStatement") {
      return statement.cases.flatMap(({ consequent }) => consequent.flatMap(getReturnedValues))
    } else if (statement?.type === "TryStatement") {
      return [statement.block, statement.handler?.body, statement.finalizer].flatMap(
        getReturnedValues,
      )
    } else if (
      statement?.type === "LabeledStatement" ||
      statement?.type === "WhileStatement" ||
      statement?.type === "DoWhileStatement" ||
      statement?.type === "ForStatement" ||
      statement?.type === "ForInStatement" ||
      statement?.type === "ForOfStatement"
    ) {
      return getReturnedValues(statement.body)
    } else return []
  }

  /**
   * Calls `add` on the values returned from a function body: the expression of an arrow function
   * without a block, else the arguments of the return statements in the block.
   */
  const forEachReturn = (body: ESTree.Node | null, add: (value: ESTree.Node) => void): void => {
    if (body?.type === "BlockStatement") {
      for (const returned of getReturnedValues(body)) add(returned)
    } else if (body) add(body)
  }

  /**
   * Adds the class strings of a value holding classes: its object values at any depth, array
   * elements and function returns.
   */
  function addClassValue(node: ESTree.Node): void {
    const value = unwrapTsExpression(node)

    if (value.type === "ObjectExpression") {
      for (const property of value.properties) {
        if (property.type === "Property") addClassValue(property.value)
      }
    } else if (value.type === "ArrayExpression") {
      for (const element of value.elements) {
        if (element) addClassValue(element)
      }
    } else if (value.type === "ArrowFunctionExpression" || value.type === "FunctionExpression") {
      forEachReturn(value.body, addClassValue)
    } else {
      checkBranching(value)
      addPossibleLiteral(value, "value")
    }
  }

  /**
   * Adds the class strings of a value read the way clsx reads its arguments: strings, array
   * elements at any depth, object keys, computed or not, and both branches of a class choice.
   * Object values toggle the classes of their keys.
   */
  function addClsxValue(node: ESTree.Node): void {
    const value = unwrapTsExpression(node)

    if (value.type === "ObjectExpression") {
      for (const property of value.properties) {
        if (property.type === "Property") {
          if (property.computed) checkBranching(property.key)
          addPossibleLiteral(property.key, "key", { computed: property.computed, object: value })
        }
      }
    } else if (value.type === "ArrayExpression") {
      for (const element of value.elements) {
        if (element) addClsxValue(element)
      }
    } else if (value.type === "ConditionalExpression" && isClassChoice(value)) {
      for (const branch of [value.consequent, value.alternate]) {
        checkBranching(branch)
        addPossibleLiteral(unwrapTsExpression(branch), "value")
      }
    } else {
      checkBranching(value)
      addPossibleLiteral(value, "value")
    }
  }

  /**
   * Adds the class strings of a call argument read by `addValue`, or of the string branches of a
   * conditional or logical argument other than a class choice.
   */
  const addArgument = (argument: ESTree.Node, addValue: (value: ESTree.Node) => void): void => {
    if (argument.type === "ConditionalExpression" && !isClassChoice(argument)) {
      checkBranching(argument)
      addPossibleLiteral(argument.consequent, "value")
      addPossibleLiteral(argument.alternate, "value")
    } else if (argument.type === "LogicalExpression") {
      checkBranching(argument)
      addPossibleLiteral(argument.left, "value")
      addPossibleLiteral(argument.right, "value")
    } else addValue(argument)
  }

  /**
   * Adds the class strings of a `classVarianceUtils` call: its base classes, the options of the
   * `variants` of its configuration and the `class` or `className` of its `compoundVariants`.
   */
  const addVarianceArguments = ({ arguments: [base, config] }: ESTree.CallExpression): void => {
    if (base) addArgument(base, addClsxValue)

    for (const property of getProperties(config)) {
      const name = getPropertyName(property)
      const value = unwrapTsExpression(property.value)

      if (name === "variants") {
        for (const variant of getProperties(value)) {
          for (const option of getProperties(variant.value)) addClsxValue(option.value)
        }
      } else if (name === "compoundVariants" && value.type === "ArrayExpression") {
        for (const entry of value.elements) {
          for (const entryProperty of getProperties(entry)) {
            const entryName = getPropertyName(entryProperty) ?? ""
            if (["class", "className"].includes(entryName)) addClsxValue(entryProperty.value)
          }
        }
      }
    }
  }

  /**
   * Adds the class strings of a value typed with the class type, trusted to be a `string` alias:
   * its parts known to be of another kind go to `onNonStringClassTypeValue` instead.
   */
  const addClassTypeValue = (value: ESTree.Node): void => {
    const kind = getValueKind(value)

    for (const part of getNonStringParts(value)) addNonStringValue(part)

    if (value.type !== "CallExpression" && (kind === undefined || kind === "string")) {
      checkBranching(value)
      addPossibleLiteral(value, "value")
    }
  }

  /**
   * Returns the names of the properties and methods declared by name in `members`.
   */
  const getMemberNames = (members: ESTree.TSSignature[]): Set<string> =>
    new Set(
      members.flatMap((member) => {
        const name =
          member.type === "TSPropertySignature" || member.type === "TSMethodSignature"
            ? getPropertyName(member)
            : undefined

        return name === undefined ? [] : [name]
      }),
    )

  /**
   * Adds the class strings of the property values of `value`, an object literal typed by
   * `members`, the members of an object type literal or interface: by member name, else by index
   * signature, unless another part of the type declares the property by name, as
   * `namedElsewhere` tells.
   */
  const addTypedMembers = (
    members: ESTree.TSSignature[],
    value: ESTree.Node,
    namedElsewhere: ReadonlySet<string>,
  ): void => {
    const memberNames = getMemberNames(members)
    const memberTypes = new Map<string, ESTree.TSType>()
    let indexType: ESTree.TSType | undefined

    for (const member of members) {
      if (member.type === "TSPropertySignature" && member.typeAnnotation) {
        const name = getPropertyName(member)
        if (name !== undefined) memberTypes.set(name, member.typeAnnotation.typeAnnotation)
      } else if (member.type === "TSIndexSignature") {
        indexType = member.typeAnnotation.typeAnnotation
      }
    }

    for (const property of getProperties(value)) {
      const name = getPropertyName(property)
      const isNamed = name !== undefined && (memberNames.has(name) || namedElsewhere.has(name))
      const type = isNamed ? memberTypes.get(name) : indexType

      if (type) addTypedValue(type, property.value)
    }
  }

  /**
   * Returns the keys admitted by a key type, through unions and the type aliases of the file. The
   * class type, a `string` alias, admits every key.
   */
  const getAdmittedKeys = (
    type: ESTree.TSType,
    expanded: ReadonlySet<ESTree.Node> = new Set(),
  ): AdmittedKeys => {
    if (type.type === "TSLiteralType" && isStringLiteral(type.literal)) {
      return new Set([type.literal.value])
    } else if (type.type === "TSStringKeyword") {
      return "every"
    } else if (type.type === "TSUnionType") {
      const memberKeys = type.types.map((member) => getAdmittedKeys(member, expanded))
      const listedKeys = memberKeys.filter((keys) => keys instanceof Set)

      if (memberKeys.includes("every")) {
        return "every"
      } else if (listedKeys.length < memberKeys.length) {
        return "unknown"
      } else return new Set(listedKeys.flatMap((keys) => [...keys]))
    } else if (type.type === "TSTypeReference" && type.typeName.type === "Identifier") {
      const resolved = resolveTypeName(type.typeName, expanded)

      if (resolved?.kind === "classType") {
        return "every"
      } else if (resolved?.kind === "alias" && !expanded.has(resolved.declaration)) {
        const { declaration } = resolved

        return getAdmittedKeys(declaration.typeAnnotation, new Set(expanded).add(declaration))
      } else return "unknown"
    } else return "unknown"
  }

  /**
   * Returns the string literal keys listed by a key type, as `getAdmittedKeys` tells them.
   */
  const getListedKeys = (keyType: ESTree.TSType): Set<string> => {
    const keys = getAdmittedKeys(keyType)

    return keys instanceof Set ? keys : new Set()
  }

  /**
   * Adds the class strings of the property values of `value`, an object literal mapping the keys
   * admitted by `keyType` to values typed `type`. Keys unknown in the file admit every property:
   * TypeScript confines an object literal to the keys of its type. `keysElsewhere` tells that
   * other parts of that type admit properties too, which leaves the membership of each property in
   * unknown keys open, and its value untouched. A property named in `namedElsewhere` takes the
   * type declared there instead of the type of every or unknown keys.
   */
  const addKeyedValues = (
    keyType: ESTree.TSType,
    type: ESTree.TSType,
    value: ESTree.Node,
    { keysElsewhere, namedElsewhere }: TypeWalk,
  ): void => {
    const keys = getAdmittedKeys(keyType)
    const admitsUnlisted = keys === "every" || (keys === "unknown" && !keysElsewhere)

    for (const property of getProperties(value)) {
      const name = getPropertyName(property)
      const isListed = keys instanceof Set && name !== undefined && keys.has(name)
      const isNamedElsewhere = name !== undefined && namedElsewhere.has(name)

      if (isListed || (admitsUnlisted && !isNamedElsewhere)) addTypedValue(type, property.value)
    }
  }

  /**
   * Adds the class strings of the elements of `value`, an array literal of elements typed `type`.
   */
  const addTypedElements = (type: ESTree.TSType, value: ESTree.Node): void => {
    if (value.type === "ArrayExpression") {
      for (const element of value.elements) {
        if (element && element.type !== "SpreadElement") addTypedValue(type, element)
      }
    }
  }

  /**
   * Adds the class strings of the values returned from `value`, a function whose return type is
   * `type`.
   */
  const addTypedReturns = (type: ESTree.TSType, value: ESTree.Node): void => {
    if (value.type === "ArrowFunctionExpression" || value.type === "FunctionExpression") {
      forEachReturn(value.body, (returned) => addTypedValue(type, returned))
    }
  }

  /**
   * Tells whether a value of `type` may be `value` as far as the file tells: false where the kind
   * or the literal value of `value` rules `type` out, or where `value` is an object literal
   * lacking a required property of an object type or holding a property ruled out by its declared
   * type. Either branch of a conditional or logical expression may stand for the value. The class
   * type takes the values admitted by `classTypeKinds`.
   */
  function mayHold(
    type: ESTree.TSType,
    node: ESTree.Node,
    classTypeKinds: ClassTypeKinds,
    expanded: ReadonlySet<ESTree.Node> = new Set(),
  ): boolean {
    const value = unwrapTsExpression(node)
    const kind = getValueKind(value)

    if (value.type === "ConditionalExpression") {
      return [value.consequent, value.alternate].some((branch) =>
        mayHold(type, branch, classTypeKinds, expanded),
      )
    } else if (value.type === "LogicalExpression") {
      return [value.left, value.right].some((operand) =>
        mayHold(type, operand, classTypeKinds, expanded),
      )
    } else if (type.type === "TSUnionType") {
      return type.types.some((member) => mayHold(member, value, classTypeKinds, expanded))
    } else if (type.type === "TSIntersectionType") {
      return type.types.every((member) => mayHold(member, value, classTypeKinds, expanded))
    } else if (type.type === "TSTypeOperator" && type.operator === "readonly") {
      return mayHold(type.typeAnnotation, value, classTypeKinds, expanded)
    } else if (type.type === "TSTypeReference" && type.typeName.type === "Identifier") {
      return mayHoldReferenced(
        type.typeName,
        type.typeArguments?.params ?? [],
        value,
        classTypeKinds,
        expanded,
      )
    } else if (type.type === "TSTypeLiteral") {
      return mayHoldMembers(type.members, value, classTypeKinds)
    } else if (type.type === "TSMappedType") {
      return kind === undefined || kind === "object"
    } else if (type.type === "TSArrayType" || type.type === "TSTupleType") {
      return kind === undefined || kind === "array"
    } else if (type.type === "TSFunctionType" || type.type === "TSConstructorType") {
      return kind === undefined || kind === "function"
    } else if (type.type === "TSLiteralType") {
      const literal = getLiteralValue(type.literal)
      const valueLiteral = getLiteralValue(value)

      return (
        kind === undefined ||
        literal === undefined ||
        (kind === typeof literal && (valueLiteral === undefined || valueLiteral === literal))
      )
    } else if (type.type in PRIMITIVE_KINDS) {
      return kind === undefined || kind === PRIMITIVE_KINDS[type.type]
    } else if (isNullishType(type)) {
      return kind === undefined
    } else return true
  }

  /**
   * Tells whether a value of the type referenced by `typeName` with `typeArguments` may be
   * `value`, as `mayHold` tells it.
   */
  function mayHoldReferenced(
    typeName: ESTree.IdentifierReference,
    [first]: ESTree.TSType[],
    value: ESTree.Node,
    classTypeKinds: ClassTypeKinds,
    expanded: ReadonlySet<ESTree.Node>,
  ): boolean {
    const resolved = resolveTypeName(typeName, expanded)
    const isGlobal = resolved === undefined
    const kind = getValueKind(value)

    if (resolved?.kind === "classType") {
      return classTypeKinds === "any" || kind === undefined || kind === "string"
    } else if (resolved?.kind === "alias") {
      const { declaration } = resolved

      return (
        expanded.has(declaration) ||
        mayHold(
          declaration.typeAnnotation,
          value,
          classTypeKinds,
          new Set(expanded).add(declaration),
        )
      )
    } else if (resolved?.kind === "interface") {
      return mayHoldMembers(
        resolved.declarations.flatMap(({ body }) => body.body),
        value,
        classTypeKinds,
      )
    } else if (isGlobal && typeName.name === "Record") {
      return kind === undefined || kind === "object"
    } else if (isGlobal && ["Array", "ReadonlyArray"].includes(typeName.name)) {
      return kind === undefined || kind === "array"
    } else if (isGlobal && ["NonNullable", "Readonly"].includes(typeName.name) && first) {
      return mayHold(first, value, classTypeKinds, expanded)
    } else return true
  }

  /**
   * Tells whether a value of an object type with `members` may be `value`: an object literal
   * setting every required property declared in `members`, unless a spread or a computed key may
   * set it, to a value its declared type may hold, a function where `members` declare a call or
   * construct signature, or a value of a kind unknown in the file. The class type takes the values
   * admitted by `classTypeKinds`.
   */
  function mayHoldMembers(
    members: ESTree.TSSignature[],
    value: ESTree.Node,
    classTypeKinds: ClassTypeKinds,
  ): boolean {
    const kind = getValueKind(value)

    if (value.type === "ObjectExpression") {
      //* Accessors map to `undefined`: their functions are not the values of their properties.
      const propertyValues = new Map<string, ESTree.Node | undefined>()
      let setsUnknownKeys = false

      for (const property of value.properties) {
        const name = property.type === "Property" ? getPropertyName(property) : undefined

        if (property.type !== "Property" || name === undefined) {
          setsUnknownKeys = true
        } else propertyValues.set(name, property.kind === "init" ? property.value : undefined)
      }

      return members.every((member) => {
        const name = member.type === "TSPropertySignature" ? getPropertyName(member) : undefined
        const propertyValue = name === undefined ? undefined : propertyValues.get(name)

        if (member.type !== "TSPropertySignature" || name === undefined) {
          return true
        } else if (propertyValue && member.typeAnnotation) {
          return mayHold(member.typeAnnotation.typeAnnotation, propertyValue, classTypeKinds)
        } else return propertyValues.has(name) || member.optional || setsUnknownKeys
      })
    } else if (kind === "function") {
      return members.some(
        ({ type }) =>
          type === "TSCallSignatureDeclaration" || type === "TSConstructSignatureDeclaration",
      )
    } else return kind === undefined
  }

  /**
   * Returns the names of the properties declared by name in `type`: the members of object type
   * literals and interfaces and the keys listed by `Record` and mapped types, through
   * intersections, unions, `readonly`, `PASS_THROUGH_TYPES`, type aliases and the types extended
   * by interfaces.
   */
  function getNamedKeys(type: ESTree.TSType, expanded: ReadonlySet<ESTree.Node>): Set<string> {
    if (type.type === "TSIntersectionType" || type.type === "TSUnionType") {
      return new Set(type.types.flatMap((member) => [...getNamedKeys(member, expanded)]))
    } else if (type.type === "TSTypeOperator" && type.operator === "readonly") {
      return getNamedKeys(type.typeAnnotation, expanded)
    } else if (type.type === "TSTypeLiteral") {
      return getMemberNames(type.members)
    } else if (type.type === "TSMappedType") {
      bindTypeParameters(type)

      return getListedKeys(type.nameType ?? type.constraint)
    } else if (type.type === "TSTypeReference" && type.typeName.type === "Identifier") {
      return getReferencedNamedKeys(type.typeName, type.typeArguments?.params ?? [], expanded)
    } else return new Set()
  }

  /**
   * Returns the names of the properties declared by name in the type referenced by `typeName`
   * with `typeArguments`, as `getNamedKeys` tells them.
   */
  function getReferencedNamedKeys(
    typeName: ESTree.IdentifierReference,
    [first]: ESTree.TSType[],
    expanded: ReadonlySet<ESTree.Node>,
  ): Set<string> {
    const resolved = resolveTypeName(typeName, expanded)
    const isGlobal = resolved === undefined

    if (resolved?.kind === "alias" && !expanded.has(resolved.declaration)) {
      const { declaration } = resolved

      return getNamedKeys(declaration.typeAnnotation, new Set(expanded).add(declaration))
    } else if (
      resolved?.kind === "interface" &&
      !resolved.declarations.some((declaration) => expanded.has(declaration))
    ) {
      const { declarations } = resolved
      const expandedHere = new Set([...expanded, ...declarations])

      const heritageNames = declarations
        .flatMap((declaration) => declaration.extends)
        .flatMap((heritage) => [...getHeritageNamedKeys(heritage, expandedHere)])

      return new Set([
        ...getMemberNames(declarations.flatMap(({ body }) => body.body)),
        ...heritageNames,
      ])
    } else if (isGlobal && typeName.name === "Record" && first) {
      return getListedKeys(first)
    } else if (isGlobal && PASS_THROUGH_TYPES.includes(typeName.name) && first) {
      return getNamedKeys(first, expanded)
    } else return new Set()
  }

  /**
   * Returns the names of the properties declared by name in a type extended by an interface.
   */
  const getHeritageNamedKeys = (
    { expression, typeArguments }: ESTree.TSInterfaceHeritage,
    expanded: ReadonlySet<ESTree.Node>,
  ): Set<string> =>
    expression.type === "Identifier"
      ? getReferencedNamedKeys(expression, typeArguments?.params ?? [], expanded)
      : new Set()

  /**
   * Adds the class strings selected through every member of `type`, a union, able to hold
   * `value`, as `mayHold` tells it, each member read apart. The class type takes strings and
   * values of a kind unknown in the file, and every value where no member takes `value` otherwise,
   * letting a value of another kind reach it and get reported. A value outside every member is
   * left untouched, as are the parts of a value held by several members unless all of them select
   * those parts. Nullish members are skipped: a nullish value carries none of the class strings.
   */
  function addUnionValue({ types }: ESTree.TSUnionType, value: ESTree.Node, walk: TypeWalk): void {
    const members = types.filter((member) => !isNullishType(member))

    const stringHolders = members.filter((member) =>
      mayHold(member, value, "string", walk.expanded),
    )

    const holders =
      stringHolders.length > 0
        ? stringHolders
        : members.filter((member) => mayHold(member, value, "any", walk.expanded))

    const selections = holders.map((member) =>
      selectApart(() => addTypedValue(member, value, walk)),
    )

    addShared(
      selections.map(({ classStrings }) => classStrings),
      addClassString,
    )

    addShared(
      selections.map(({ branchings }) => branchings),
      addBranching,
    )

    addShared(
      selections.map(({ nonStringValues }) => nonStringValues),
      addNonStringValue,
    )
  }

  /**
   * Adds the class strings of a value of type `type`, holding classes where `type` resolves to the
   * class type, through the members of a union as `addUnionValue` reads them, and the parts of an
   * intersection, each leaving the properties declared by name in the others to them.
   */
  function addTypedValue(type: ESTree.TSType, node: ESTree.Node, walk: TypeWalk = NEW_WALK): void {
    const value = unwrapTsExpression(node)

    if (type.type === "TSTypeReference" && type.typeName.type === "Identifier") {
      addReferencedValue(type.typeName, type.typeArguments?.params ?? [], value, walk)
    } else if (type.type === "TSTypeOperator" && type.operator === "readonly") {
      addTypedValue(type.typeAnnotation, value, walk)
    } else if (type.type === "TSUnionType") {
      addUnionValue(type, value, walk)
    } else if (type.type === "TSIntersectionType") {
      for (const member of type.types) {
        const namedInOthers = type.types.flatMap((other) =>
          other === member ? [] : [...getNamedKeys(other, walk.expanded)],
        )

        addTypedValue(member, value, {
          ...walk,
          keysElsewhere: true,
          namedElsewhere: new Set([...walk.namedElsewhere, ...namedInOthers]),
        })
      }
    } else if (type.type === "TSTypeLiteral") {
      addTypedMembers(type.members, value, walk.namedElsewhere)
    } else if (type.type === "TSMappedType" && type.typeAnnotation) {
      bindTypeParameters(type)
      addKeyedValues(type.nameType ?? type.constraint, type.typeAnnotation, value, walk)
    } else if (type.type === "TSArrayType") {
      addTypedElements(type.elementType, value)
    } else if (type.type === "TSFunctionType") {
      bindTypeParameters(type)
      addTypedReturns(type.returnType.typeAnnotation, value)
    }
  }

  /**
   * Adds the class strings of a value typed by the interface merged from `declarations`, through
   * its members and the types it extends. Each of these parts admits properties next to the
   * others, as `keysElsewhere` tells, and leaves the properties declared by name in the others to
   * them.
   */
  const addInterfaceValue = (
    declarations: ESTree.TSInterfaceDeclaration[],
    value: ESTree.Node,
    walk: TypeWalk,
  ): void => {
    if (!declarations.some((declaration) => walk.expanded.has(declaration))) {
      const expanded = new Set([...walk.expanded, ...declarations])
      const members = declarations.flatMap(({ body }) => body.body)
      const heritages = declarations.flatMap((declaration) => declaration.extends)
      const memberNames = getMemberNames(members)
      const heritageNames = heritages.map((heritage) => getHeritageNamedKeys(heritage, expanded))
      const keysElsewhere = walk.keysElsewhere || members.length > 0 || heritages.length > 1

      addTypedMembers(
        members,
        value,
        new Set([...walk.namedElsewhere, ...heritageNames.flatMap((names) => [...names])]),
      )

      for (const [index, { expression, typeArguments }] of heritages.entries()) {
        const namedElsewhere = new Set([
          ...walk.namedElsewhere,
          ...memberNames,
          ...heritageNames.flatMap((names, other) => (other === index ? [] : [...names])),
        ])

        if (expression.type === "Identifier") {
          addReferencedValue(expression, typeArguments?.params ?? [], value, {
            expanded,
            keysElsewhere,
            namedElsewhere,
          })
        }
      }
    }
  }

  /**
   * Adds the class strings of a value of the type referenced by `typeName` with `typeArguments`:
   * the class type, a type alias or interface of the file, or a global type applying its type
   * arguments to the value or to its parts.
   */
  function addReferencedValue(
    typeName: ESTree.IdentifierReference,
    [first, second]: ESTree.TSType[],
    value: ESTree.Node,
    walk: TypeWalk,
  ): void {
    const resolved = resolveTypeName(typeName, walk.expanded)
    const isGlobal = resolved === undefined

    if (resolved?.kind === "classType") {
      addClassTypeValue(value)
    } else if (resolved?.kind === "alias" && !walk.expanded.has(resolved.declaration)) {
      const { declaration } = resolved

      addTypedValue(declaration.typeAnnotation, value, {
        ...walk,
        expanded: new Set(walk.expanded).add(declaration),
      })
    } else if (resolved?.kind === "interface") {
      addInterfaceValue(resolved.declarations, value, walk)
    } else if (isGlobal && typeName.name === "Record" && first && second) {
      addKeyedValues(first, second, value, walk)
    } else if (isGlobal && ["Array", "ReadonlyArray"].includes(typeName.name) && first) {
      addTypedElements(first, value)
    } else if (isGlobal && PASS_THROUGH_TYPES.includes(typeName.name) && first) {
      addTypedValue(first, value, walk)
    }
  }

  /**
   * Adds the class strings returned from a function with a return type annotation.
   */
  const addAnnotatedReturns = ({
    returnType,
    body,
  }: ESTree.ArrowFunctionExpression | ESTree.Function): void => {
    if (returnType) forEachReturn(body, (value) => addTypedValue(returnType.typeAnnotation, value))
  }

  /**
   * Binds the type parameters of a function, then adds the class strings returned from it.
   */
  const visitFunction = (node: ESTree.ArrowFunctionExpression | ESTree.Function): void => {
    bindTypeParameters(node)
    addAnnotatedReturns(node)
  }

  return {
    Program({ body }: ESTree.Program): void {
      bindStatements(body, 0, Number.POSITIVE_INFINITY)
    },

    BlockStatement({ body, start, end }: ESTree.BlockStatement): void {
      bindStatements(body, start, end)
    },

    StaticBlock({ body, start, end }: ESTree.StaticBlock): void {
      bindStatements(body, start, end)
    },

    TSModuleBlock({ body, start, end }: ESTree.TSModuleBlock): void {
      bindStatements(body, start, end)
    },

    SwitchStatement({ cases, start, end }: ESTree.SwitchStatement): void {
      bindStatements(
        cases.flatMap(({ consequent }) => consequent),
        start,
        end,
      )
    },

    ClassDeclaration(node: ESTree.Class): void {
      bindTypeParameters(node)
    },

    ClassExpression(node: ESTree.Class): void {
      bindTypeParameters(node)
    },

    JSXAttribute(node: ESTree.JSXAttribute): void {
      const { name, value } = node

      if (name.type !== "JSXIdentifier" || !isClassAttribute(name.name)) {
        return void 0
      }

      if (value?.type === "JSXExpressionContainer") {
        const { expression } = value
        checkBranching(expression)

        if (expression.type === "ConditionalExpression") {
          addPossibleLiteral(expression.consequent, "branch")
          addPossibleLiteral(expression.alternate, "branch")
        } else if (expression.type === "LogicalExpression") {
          addPossibleLiteral(expression.left, "branch")
          addPossibleLiteral(expression.right, "branch")
        } else if (
          expression.type === "CallExpression" &&
          isCallTo(classAggregationUtils, expression.callee) &&
          expression.arguments.length === 1 &&
          expression.arguments[0]
        ) {
          addPossibleLiteral(expression.arguments[0], "value", { wrapper: value })
        } else if (unwrapTsExpression(expression).type === "ObjectExpression") {
          addClassValue(expression)
        } else addPossibleLiteral(expression, "attribute", { container: value })
      } else if (value) addPossibleLiteral(value, "attribute")
    },

    CallExpression(node: ESTree.CallExpression): void {
      if (isCallTo(classAggregationUtils, node.callee)) {
        for (const argument of node.arguments) addArgument(argument, addClsxValue)
      } else if (isCallTo(classVarianceUtils, node.callee)) addVarianceArguments(node)
    },

    VariableDeclarator({ id, init }: ESTree.VariableDeclarator): void {
      if (id.typeAnnotation && init) addTypedValue(id.typeAnnotation.typeAnnotation, init)
    },

    TSSatisfiesExpression({ expression, typeAnnotation }: ESTree.TSSatisfiesExpression): void {
      addTypedValue(typeAnnotation, expression)
    },

    ArrowFunctionExpression(node: ESTree.ArrowFunctionExpression): void {
      visitFunction(node)
    },

    FunctionDeclaration(node: ESTree.Function): void {
      visitFunction(node)
    },

    FunctionExpression(node: ESTree.Function): void {
      visitFunction(node)
    },
  }
}

/**
 * Returns the class strings selected by `selection` in `text`, parsed as the content of the file
 * `filename`, in visiting order like Oxlint, or `undefined` when `text` fails to parse. Oxlint
 * keeps its parser out of reach of plugins: oxc-parser builds the same ESTree AST, without
 * parenthesized expressions.
 */
export const findClassStrings = (
  filename: string,
  text: string,
  selection: ClassStringSelection,
): ClassString[] | undefined => {
  const { program, errors } = parseSync(filename, text, { range: true, preserveParens: false })

  if (errors.length) {
    return undefined
  } else {
    const classStrings: ClassString[] = []

    const classValueVisitor = createClassValueVisitor(selection, {
      onClassString: (classString) => classStrings.push(classString),
    })

    //! The handlers take Oxlint node types, declared apart from the oxc-parser ones and
    //! incompatible with some of them.
    new Visitor(classValueVisitor as unknown as VisitorObject).visit(program)

    return classStrings
  }
}

/**
 * Returns the static text segments of a class string with their offsets in `text`, the source
 * holding it: the source between the quotes of a string literal, the name of an identifier key,
 * or the raw text of each template quasi.
 */
export const getClassSegments = (text: string, node: ClassString["node"]): ClassSegment[] => {
  if (node.type === "Literal") {
    return [{ start: node.start + 1, text: text.slice(node.start + 1, node.end - 1) }]
  } else if (node.type === "Identifier") {
    return [{ start: node.start, text: node.name }]
  } else {
    const quasis = node.type === "TemplateLiteral" ? node.quasis : node.quasi.quasis

    return quasis.map((quasi) => ({
      start: quasi.start + text.slice(quasi.start, quasi.end).indexOf(quasi.value.raw),
      text: quasi.value.raw,
    }))
  }
}

/**
 * Splits a class segment at whitespace outside variant groups, such as `hover:(p-1 m-2)`,
 * ignoring parentheses in arbitrary values, such as `content-['(']`.
 */
const scanClassTokens = ({
  start,
  text,
}: ClassSegment): { tokens: ClassToken[]; balanced: boolean } => {
  const tokens: ClassToken[] = []
  let balanced = true
  let groupDepth = 0
  let bracketDepth = 0
  let tokenStart: number | undefined

  for (let index = 0; index <= text.length; index++) {
    const char = text[index]

    if (char === undefined || (groupDepth === 0 && /\s/.test(char))) {
      if (tokenStart !== undefined) {
        tokens.push({
          value: text.slice(tokenStart, index),
          start: start + tokenStart,
          end: start + index,
        })

        tokenStart = undefined
      }
    } else {
      tokenStart ??= index

      if (char === "[") {
        bracketDepth++
      } else if (char === "]") {
        bracketDepth = Math.max(bracketDepth - 1, 0)
      } else if (char === "(" && bracketDepth === 0) {
        groupDepth++
      } else if (char === ")" && bracketDepth === 0) {
        balanced &&= groupDepth > 0
        groupDepth = Math.max(groupDepth - 1, 0)
      }
    }
  }

  return { tokens, balanced: balanced && groupDepth === 0 }
}

export const getClassTokens = (segment: ClassSegment): ClassToken[] =>
  scanClassTokens(segment).tokens

/**
 * Returns the classes of class tokens, each with its token, a variant group holding its expanded
 * classes.
 */
export const getTokenClasses = (
  context: Context,
  tokens: ClassToken[],
): { token: ClassToken; className: string }[] => {
  const groupTokens = tokens.filter(({ value }) => /[:-]\(/.test(value))

  const expanded = groupTokens.length
    ? expandVariantGroups(
        context,
        groupTokens.map(({ value }) => value),
      )
    : []

  const groupClasses = new Map(groupTokens.map((token, index) => [token, expanded[index]]))

  return tokens.flatMap((token) =>
    (groupClasses.get(token) ?? [token.value]).map((className) => ({ token, className })),
  )
}

export const hasBalancedGroups = (segment: ClassSegment): boolean =>
  scanClassTokens(segment).balanced

/**
 * Matches the text of an `oxlint-disable-next-line` or `eslint-disable-next-line` comment,
 * capturing its rule list with the description.
 */
const NEXT_LINE_DIRECTIVE_PATTERN = /^\s*(?:eslint|oxlint)-disable-next-line(?=\s|$)(.*)$/s

/**
 * Returns the end offset and end line of every `oxlint-disable-next-line` comment, or its
 * `eslint-` counterpart, disabling the rule of `context`: comments naming no rule or naming its ID,
 * the rule list ending at a `--` or ` - ` description, as Oxlint reads them.
 */
const getNextLineDirectives = (context: Context): { end: number; line: number }[] =>
  context.sourceCode.getAllComments().flatMap((comment) => {
    const ruleNames = NEXT_LINE_DIRECTIVE_PATTERN.exec(comment.value)?.[1]
      ?.split(/--|\s-\s/)[0]
      ?.split(/[\s,]+/)
      .filter(Boolean)

    return ruleNames && (!ruleNames.length || ruleNames.includes(context.id))
      ? [{ end: comment.end, line: context.sourceCode.getLocFromIndex(comment.end).line }]
      : []
  })

/**
 * Returns the start offsets of the class string `node` and of every construct enclosing it up to
 * the JSX tag holding it in its attributes, or the start of `node` alone outside JSX attributes.
 */
const getEnclosingStarts = (node: ClassString["node"]): number[] => {
  const starts = [node.start]
  let ancestor: ESTree.Node | null = node.parent

  while (ancestor && !["JSXOpeningElement", "JSXElement", "JSXFragment"].includes(ancestor.type)) {
    starts.push(ancestor.start)
    ancestor = ancestor.parent
  }

  return ancestor?.type === "JSXOpeningElement" ? [...starts, ancestor.start] : [node.start]
}

/**
 * Returns the location reported for the class `token` of the class string `node`, spanning the
 * class. Oxlint matches an `oxlint-disable-next-line` comment to the line where a location starts,
 * and the rewrites of `class-format` and oxfmt's layout of them can move a class off the line
 * following a comment placed above the JSX tag, an attribute or a class utility argument. When a
 * comment disabling the rule of `context` precedes the line where the string or a construct
 * enclosing it up to that tag starts, the location starts at that construct, keeping the comment
 * in effect.
 */
export const getClassLocation = (
  context: Context,
  node: ClassString["node"],
  token: ClassToken,
): { start: LineColumn; end: LineColumn } => {
  const { sourceCode } = context
  const directives = getNextLineDirectives(context)

  const isDisabled = (offset: number): boolean => {
    const { line } = sourceCode.getLocFromIndex(offset)

    return directives.some((directive) => offset >= directive.end && line <= directive.line + 1)
  }

  const start = [token.start, ...getEnclosingStarts(node)].find(isDisabled) ?? token.start

  return { start: sourceCode.getLocFromIndex(start), end: sourceCode.getLocFromIndex(token.end) }
}
