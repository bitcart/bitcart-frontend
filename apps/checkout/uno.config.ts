import { presetBitcart } from "@bitcart/unocss-kit/preset"
import { defineConfig } from "unocss"

export default defineConfig({
  content: {
    pipeline: { include: [/\.tsx($|\?)/] },
    filesystem: ["../../packages/ui-kit/src/**/*.tsx"],
  },

  presets: [
    presetBitcart({
      themeOverrides: {
        name: "bitcart-checkout",
      },

      fonts: { sans: "inter", mono: "geist-mono" },
    }),
  ],
})
