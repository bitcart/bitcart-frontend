import { defineConfig } from "unocss"

import { presetBitcart } from "#/preset"

//! For internal use only.
export default defineConfig({
  presets: [presetBitcart()],
})
