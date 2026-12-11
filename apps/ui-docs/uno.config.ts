import { presetBitcart } from "@bitcart/unocss-kit/preset"
import { defineConfig } from "unocss"

export default defineConfig({
  content: {
    pipeline: { include: [/\/src\/views\/.*\.tsx($|\?)/, /\/packages\/ui-kit\/src\/.*\.tsx$/] },
    filesystem: ["../../packages/ui-kit/src/**/*.tsx"],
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
