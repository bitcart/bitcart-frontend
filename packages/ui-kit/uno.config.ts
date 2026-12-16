import { presetBitcart } from "@bitcart/unocss-kit/preset"
import { defineConfig, type UserConfig } from "unocss"

//! For internal use only.
const config: UserConfig = defineConfig({
  //! Do not define any color scheme values in this config, as they are defined in the preset
  //! and redefined at the app level on demand.
  presets: [presetBitcart()],
})

export default config
