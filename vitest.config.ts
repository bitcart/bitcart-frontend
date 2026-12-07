import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    projects: ["{apps,packages}/*/tests/unit/vitest.config.ts"],
  },
})
