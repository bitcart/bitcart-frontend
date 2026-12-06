import { cx } from "class-variance-authority"
import type { ClassValue } from "class-variance-authority/types"
import { extendTailwindMerge } from "tailwind-merge"

const twMerge = extendTailwindMerge({
  extend: { classGroups: { shadow: [{ elevation: ["none", "1", "2", "3", "4"] }] } },
})

export const cn = (...inputs: ClassValue[]): string => twMerge(cx(inputs))
