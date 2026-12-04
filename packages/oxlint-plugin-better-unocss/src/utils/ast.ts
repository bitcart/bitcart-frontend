import type { ESTree } from "@oxlint/plugins"

export const isStringLiteral = (node: ESTree.Node): node is ESTree.StringLiteral =>
  node.type === "Literal" && typeof node.value === "string"

export const isStringRaw = (tag: ESTree.Node): boolean =>
  tag.type === "MemberExpression" &&
  tag.object.type === "Identifier" &&
  tag.object.name === "String" &&
  tag.property.type === "Identifier" &&
  tag.property.name === "raw"

export const unwrapTsExpression = (node: ESTree.Node): ESTree.Node =>
  node.type === "TSAsExpression" || node.type === "TSSatisfiesExpression"
    ? unwrapTsExpression(node.expression)
    : node

export const isNullishType = ({ type }: ESTree.TSType): boolean =>
  type === "TSUndefinedKeyword" || type === "TSNullKeyword" || type === "TSVoidKeyword"

/**
 * Returns the value of a string, number or boolean literal, or of a template literal without
 * expressions.
 */
export const getLiteralValue = (node: ESTree.Node): string | number | boolean | undefined => {
  if (node.type === "Literal") {
    const { value } = node

    return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
      ? value
      : undefined
  } else if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined
  } else return undefined
}
