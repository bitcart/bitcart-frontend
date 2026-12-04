import type { Rule } from "@oxlint/plugins"

import { CLASS_STRING_SELECTION_SCHEMA } from "#/constants"
import type { ClassStringSelection } from "#/types"
import { createClassValueVisitor, getClassUtilityProposal } from "#/utils"

export const noExpressionBranching: Rule = {
  meta: {
    type: "suggestion",

    schema: [
      {
        type: "object",
        additionalProperties: false,
        properties: CLASS_STRING_SELECTION_SCHEMA,
      },
    ],
  },

  create(context) {
    const selection = (context.options[0] ?? {}) as ClassStringSelection
    const proposal = getClassUtilityProposal(selection)

    return createClassValueVisitor(selection, {
      onBranching: (node) => {
        const operator = node.type === "ConditionalExpression" ? "?:" : node.operator

        context.report({
          node,
          message: `\`${operator}\` branches a class value. ${proposal}`,
        })
      },
    })
  },
}
