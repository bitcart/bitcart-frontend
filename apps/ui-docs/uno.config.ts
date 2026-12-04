import { presetBitcart } from "@bitcart/unocss-kit/preset"
import { defineConfig } from "unocss"

export default defineConfig({
  cli: {
    entry: {
      patterns: ["src/views/**/*.{ts,tsx}", "../../packages/ui-kit/src/**/*.{ts,tsx}"],
      outFile: "src/routes/-layout/uno.generated.css",
    },
  },

  outputToCssLayers: true,

  presets: [
    presetBitcart({
      themeOverrides: {
        name: "bitcart-ui-docs",
      },

      fonts: { sans: "inter", mono: "geist-mono" },
    }),
  ],
})
