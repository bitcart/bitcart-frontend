import type { Rule } from "@oxlint/plugins"

import { CLASS_STRING_SELECTION_SCHEMA } from "#/constants"
import type { ClassStringSelection } from "#/types"
import { createClassValueVisitor, getClassUtilityProposal } from "#/utils"

export const noSubstitutionTemplates: Rule = {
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
      onClassString: ({ node }) => {
        if (node.type === "TemplateLiteral") {
          for (const expression of node.expressions) {
            context.report({
              node: expression,
              message: `\`\${}\` substitutes a value into a class template literal. ${proposal}`,
            })
          }
        }
      },
    })
  },
}
