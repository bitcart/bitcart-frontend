import { createVikeConfig } from "@bitcart/vike-app-sdk/config"
import vikeReact from "vike-react/config"

export default createVikeConfig({
  extends: [vikeReact],
  ssr: true,
})
