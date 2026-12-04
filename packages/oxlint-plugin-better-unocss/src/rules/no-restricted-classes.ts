import type { Rule } from "@oxlint/plugins"

import { CLASS_STRING_SELECTION_SCHEMA } from "#/constants"
import type { NoRestrictedClassesOptions } from "#/types"
import {
  createClassValueVisitor,
  getClassLocation,
  getClassSegments,
  getClassTokens,
  getTokenClasses,
} from "#/utils"

export const noRestrictedClasses: Rule = {
  meta: {
    type: "problem",

    schema: [
      {
        type: "object",
        additionalProperties: false,

        properties: {
          ...CLASS_STRING_SELECTION_SCHEMA,

          restrict: {
            type: "array",

            items: {
              type: "object",
              additionalProperties: false,
              required: ["pattern", "message"],
              properties: { pattern: { type: "string" }, message: { type: "string" } },
            },
          },
        },
      },
    ],
  },

  create(context) {
    const { restrict = [], ...selection } = (context.options[0] ?? {}) as NoRestrictedClassesOptions
    const { sourceCode } = context

    const restrictions = restrict.map(({ pattern, message }) => ({
      pattern: new RegExp(pattern),
      message,
    }))

    return createClassValueVisitor(selection, {
      onClassString: ({ node }) => {
        for (const segment of getClassSegments(sourceCode.text, node)) {
          for (const { token, className } of getTokenClasses(context, getClassTokens(segment))) {
            for (const { pattern, message } of restrictions) {
              const match = pattern.exec(className)

              if (match) {
                context.report({
                  message: message.replace(
                    /\$(\d+)/g,
                    (_, group: string) => match[Number(group)] ?? "",
                  ),

                  loc: getClassLocation(context, node, token),
                })

                break
              }
            }
          }
        }
      },
    })
  },
}
