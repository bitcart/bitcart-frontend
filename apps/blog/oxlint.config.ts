import { baseOxlintConfig } from "@bitcart/configs/base/oxlint"
import { reactOxlintConfig } from "@bitcart/configs/by-view-layer/react-oxlint"
import { unocssOxlintConfig } from "@bitcart/configs/supplementary/unocss-oxlint"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [baseOxlintConfig, reactOxlintConfig, unocssOxlintConfig],

  rules: {
    "react/only-export-components": ["warn", { allowConstantExport: true }],
  },

  overrides: [
    {
      files: [
        //* TanStack route modules export a non-component `Route` and define their
        //* component locally; their HMR is handled by the router's Vite plugin.
        "src/routes/**",
      ],

      rules: {
        "react/only-export-components": "off",
      },
    },
  ],
})
