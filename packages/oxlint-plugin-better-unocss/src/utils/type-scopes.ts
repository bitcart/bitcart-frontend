import type { ESTree } from "@oxlint/plugins"

import { getLiteralValue } from "./ast"

//* Built-in types holding the values of their first type argument.
export const PASS_THROUGH_TYPES: string[] = ["NonNullable", "Partial", "Readonly", "Required"]

//* Types with values other than strings only, regardless of their members or arguments.
const NON_STRING_TYPES: ESTree.TSType["type"][] = [
  "TSArrayType",
  "TSBigIntKeyword",
  "TSBooleanKeyword",
  "TSConstructorType",
  "TSFunctionType",
  "TSMappedType",
  "TSNullKeyword",
  "TSNumberKeyword",
  "TSObjectKeyword",
  "TSSymbolKeyword",
  "TSTupleType",
  "TSTypeLiteral",
  "TSUndefinedKeyword",
  "TSVoidKeyword",
]

//* Global types of objects.
const OBJECT_TYPES = ["Array", "ReadonlyArray", "Record"]

/**
 * Type bound to a name: a type alias, an interface merged from its declarations in one scope, a
 * type parameter with its constraint, a class, an enum, or an import, carrying the exported name
 * read by a named import.
 */
type TypeBinding =
  | { kind: "alias"; declaration: ESTree.TSTypeAliasDeclaration }
  | { kind: "interface"; declarations: ESTree.TSInterfaceDeclaration[] }
  | { kind: "parameter"; constraint: ESTree.TSType | null }
  | { kind: "class" | "enum" }
  | { kind: "import"; importedName: string | undefined }

/**
 * Binding of a type name in a scope, holding the positions from `start` to `end`.
 */
type ScopedBinding = { start: number; end: number; binding: TypeBinding }

/**
 * Node declaring type parameters for its own range, or a mapped type declaring its key.
 */
type TypeParameterScope =
  | ESTree.Function
  | ESTree.ArrowFunctionExpression
  | ESTree.Class
  | ESTree.TSTypeAliasDeclaration
  | ESTree.TSInterfaceDeclaration
  | ESTree.TSFunctionType
  | ESTree.TSMappedType

type TypeName = { name: string; start: number }

const CLASS_TYPE = { kind: "classType" } as const

/**
 * Resolution of a type name: the class type, a binding of the file, or `undefined` for a name
 * bound nowhere in the file, such as a global type.
 */
type ResolvedType = TypeBinding | typeof CLASS_TYPE | undefined

type TypeScopes = {
  bindStatements: (statements: ESTree.Node[], start: number, end: number) => void
  bindTypeParameters: (node: TypeParameterScope) => void
  resolveTypeName: (typeName: TypeName, expanded: ReadonlySet<ESTree.Node>) => ResolvedType
}

/**
 * Returns the type bindings of a file, filled by the visitor as it enters the scopes of the file,
 * and the resolution of type names through them, each name resolved in the innermost scope
 * binding it. `classType` names the class type, trusted to be a `string` alias, as Oxlint passes
 * JS plugins an empty `parserServices`.
 */
export const createTypeScopes = (classType: string): TypeScopes => {
  const bindings = new Map<string, ScopedBinding[]>()
  const parameterScopes = new Set<TypeParameterScope>()

  const bind = (name: string, start: number, end: number, binding: TypeBinding): void => {
    const scopedBindings = bindings.get(name) ?? []
    const sameScope = scopedBindings.find((scoped) => scoped.start === start && scoped.end === end)

    if (sameScope?.binding.kind === "interface" && binding.kind === "interface") {
      sameScope.binding.declarations.push(...binding.declarations)
    } else {
      scopedBindings.push({ start, end, binding })
      bindings.set(name, scopedBindings)
    }
  }

  /**
   * Binds the type parameters of `node`, or the key of a mapped type, for the range of `node`,
   * once per node.
   */
  const bindTypeParameters = (node: TypeParameterScope): void => {
    if (!parameterScopes.has(node)) {
      parameterScopes.add(node)

      const parameters =
        node.type === "TSMappedType"
          ? [{ name: node.key, constraint: node.constraint }]
          : (node.typeParameters?.params ?? [])

      for (const { name, constraint } of parameters) {
        bind(name.name, node.start, node.end, { kind: "parameter", constraint })
      }
    }
  }

  /**
   * Binds the types declared by `statements` for the range of their scope, from `start` to
   * `end`: imports, type aliases and interfaces with their type parameters, classes and enums.
   */
  const bindStatements = (statements: ESTree.Node[], start: number, end: number): void => {
    for (const statement of statements) {
      const declaration =
        statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration"
          ? statement.declaration
          : statement

      if (statement.type === "ImportDeclaration") {
        for (const specifier of statement.specifiers) {
          const imported = specifier.type === "ImportSpecifier" ? specifier.imported : undefined
          const importedName = imported?.type === "Identifier" ? imported.name : imported?.value
          bind(specifier.local.name, start, end, { kind: "import", importedName })
        }
      } else if (declaration?.type === "TSImportEqualsDeclaration") {
        bind(declaration.id.name, start, end, { kind: "import", importedName: undefined })
      } else if (declaration?.type === "TSTypeAliasDeclaration") {
        bind(declaration.id.name, start, end, { kind: "alias", declaration })
        bindTypeParameters(declaration)
      } else if (declaration?.type === "TSInterfaceDeclaration") {
        bind(declaration.id.name, start, end, { kind: "interface", declarations: [declaration] })
        bindTypeParameters(declaration)
      } else if (declaration?.type === "ClassDeclaration" && declaration.id) {
        bind(declaration.id.name, start, end, { kind: "class" })
      } else if (declaration?.type === "TSEnumDeclaration") {
        bind(declaration.id.name, start, end, { kind: "enum" })
      }
    }
  }

  /**
   * Returns the binding of `name` in the innermost scope holding `position`.
   */
  const findBinding = (name: string, position: number): TypeBinding | undefined => {
    let innermost: ScopedBinding | undefined

    for (const scoped of bindings.get(name) ?? []) {
      const holdsPosition = scoped.start <= position && position < scoped.end

      const isInner =
        !innermost ||
        scoped.start > innermost.start ||
        (scoped.start === innermost.start && scoped.end < innermost.end)

      if (holdsPosition && isInner) innermost = scoped
    }

    return innermost?.binding
  }

  /**
   * Resolves `typeName` through the innermost scope binding it at its position. The name stands
   * for the class type where it is a named import of it, or where it is `classType` itself,
   * unless declared as an interface, a class or an enum, or as a type alias or type parameter
   * shown by `showsNonString` to hold values other than strings. `expanded` lists the type
   * aliases and interfaces already resolved, ending reference cycles.
   */
  function resolveTypeName(
    { name, start }: TypeName,
    expanded: ReadonlySet<ESTree.Node>,
  ): ResolvedType {
    const binding = findBinding(name, start)

    if (binding?.kind === "import" && binding.importedName === classType) {
      return CLASS_TYPE
    } else if (name !== classType) {
      return binding
    } else if (binding?.kind === "alias") {
      const { declaration } = binding

      const showsOther =
        expanded.has(declaration) ||
        showsNonString(declaration.typeAnnotation, new Set(expanded).add(declaration))

      return showsOther ? binding : CLASS_TYPE
    } else if (binding?.kind === "parameter") {
      const showsOther = binding.constraint !== null && showsNonString(binding.constraint, expanded)

      return showsOther ? binding : CLASS_TYPE
    } else if (
      binding?.kind === "interface" ||
      binding?.kind === "class" ||
      binding?.kind === "enum"
    ) {
      return binding
    } else return CLASS_TYPE
  }

  /**
   * Tells whether the file shows that every value of `type` is other than a string: object,
   * array, function, number, boolean and nullish types, interfaces, classes and enums, through
   * unions and intersections made only of them, `readonly`, `PASS_THROUGH_TYPES`, type aliases
   * and the constraints of type parameters. Imports and other types unknown in the file may hold
   * strings.
   */
  function showsNonString(type: ESTree.TSType, expanded: ReadonlySet<ESTree.Node>): boolean {
    if (type.type === "TSUnionType" || type.type === "TSIntersectionType") {
      return type.types.every((member) => showsNonString(member, expanded))
    } else if (type.type === "TSTypeOperator" && type.operator === "readonly") {
      return showsNonString(type.typeAnnotation, expanded)
    } else if (type.type === "TSLiteralType") {
      const literal = getLiteralValue(type.literal)

      return literal !== undefined && typeof literal !== "string"
    } else if (type.type === "TSTypeReference" && type.typeName.type === "Identifier") {
      return showsNonStringReference(type.typeName, type.typeArguments?.params ?? [], expanded)
    } else return NON_STRING_TYPES.includes(type.type)
  }

  /**
   * Tells whether the file shows that every value of the type referenced by `typeName` with
   * `typeArguments` is other than a string, as `showsNonString` tells it.
   */
  function showsNonStringReference(
    typeName: TypeName,
    [first]: ESTree.TSType[],
    expanded: ReadonlySet<ESTree.Node>,
  ): boolean {
    const resolved = resolveTypeName(typeName, expanded)

    if (resolved?.kind === "classType" || resolved?.kind === "import") {
      return false
    } else if (resolved?.kind === "alias") {
      const { declaration } = resolved

      return (
        !expanded.has(declaration) &&
        showsNonString(declaration.typeAnnotation, new Set(expanded).add(declaration))
      )
    } else if (resolved?.kind === "parameter") {
      return resolved.constraint !== null && showsNonString(resolved.constraint, expanded)
    } else if (resolved) {
      return true
    } else if (PASS_THROUGH_TYPES.includes(typeName.name) && first) {
      return showsNonString(first, expanded)
    } else return OBJECT_TYPES.includes(typeName.name)
  }

  return { bindStatements, bindTypeParameters, resolveTypeName }
}
