import type { Rule } from "@oxlint/plugins"

import { findConflicts } from "#/_internal"
import { CLASS_STRING_SELECTION_SCHEMA } from "#/constants"
import type { ClassString, ClassStringSelection } from "#/types"
import {
  createClassValueVisitor,
  getClassLocation,
  getClassSegments,
  getClassTokens,
  getTokenClasses,
} from "#/utils"

export const noConflictingClasses: Rule = {
  meta: {
    type: "problem",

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
    const { sourceCode } = context

    const classLists: {
      node: ClassString["node"]
      classes: ReturnType<typeof getTokenClasses>
    }[] = []

    const classValueVisitor = createClassValueVisitor(selection, {
      onClassString: ({ node }) => {
        for (const segment of getClassSegments(sourceCode.text, node)) {
          const classes = getTokenClasses(context, getClassTokens(segment))
          if (classes.length > 1) classLists.push({ node, classes })
        }
      },
    })

    return {
      ...classValueVisitor,

      "Program:exit"(): void {
        if (!classLists.length) return void 0

        const conflictLists = findConflicts(
          context,
          classLists.map(({ classes }) => classes.map(({ className }) => className)),
        )

        for (const [index, conflicts] of conflictLists.entries()) {
          for (const [className, otherClassName, properties] of conflicts) {
            const classList = classLists[index]

            const token = classList?.classes.find(
              ({ className: name }) => name === otherClassName,
            )?.token

            if (classList && token) {
              context.report({
                message:
                  `"${otherClassName}" and "${className}" set the same CSS properties: ` +
                  `${properties.map((property) => `"${property}"`).join(", ")}.`,

                loc: getClassLocation(context, classList.node, token),
              })
            }
          }
        }
      },
    }
  },
}
