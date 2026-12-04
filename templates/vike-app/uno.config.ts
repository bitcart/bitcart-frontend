import { presetBitcart } from "@bitcart/unocss-kit/preset"
import { defineConfig } from "unocss"

export default defineConfig({
  cli: {
    entry: {
      patterns: ["src/**/*.tsx", "../../packages/ui-kit/src/**/*.tsx"],
      outFile: "src/pages/uno.generated.css",
    },
  },

  presets: [
    presetBitcart({
      themeOverrides: {
        name: "bitcart-vike-app-template",

        light: {},

        dark: {},
      },

      fonts: { sans: "inter" },
    }),
  ],
})
