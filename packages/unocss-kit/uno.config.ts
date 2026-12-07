import { defineConfig } from "unocss"

import { presetBitcart } from "#package/src/preset"

//! For internal use only.
export default defineConfig({
  presets: [presetBitcart()],
})
