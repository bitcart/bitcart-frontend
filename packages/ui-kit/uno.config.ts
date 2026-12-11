import { presetBitcart } from "@bitcart/unocss-kit/preset"
import { defineConfig } from "unocss"

//! For internal use only.
export default defineConfig({
  //! Do not define any color scheme values in this config, as they are defined in the preset
  //! and redefined at the app level on demand.
  presets: [presetBitcart()],
})
