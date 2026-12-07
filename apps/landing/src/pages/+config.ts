import { createVikeConfig } from "@bitcart/vike-app-sdk/config"
import vikeReactQuery from "vike-react-query/config"
import vikeReact from "vike-react/config"

export default createVikeConfig({
  extends: [vikeReact, vikeReactQuery],
  passToClient: ["web3icons"],
  ssr: true,
})
