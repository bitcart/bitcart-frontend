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
        name: "bitcart-vike-app-template",

        light: {},

        dark: {},
      },

      fonts: { sans: "inter" },
    }),
  ],
})
