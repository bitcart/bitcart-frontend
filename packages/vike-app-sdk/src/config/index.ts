import type { Config } from "vike/types"

export type VikeConfigInputs = Pick<Config, "extends" | "passToClient"> & {
  ssr?: boolean
}

/**
 * https://vike.dev/config
 */
export const createVikeConfig = ({
  //* `extends` is a reserved word in TS
  extends: extendsConfig,
  passToClient = [],
  ssr,
}: VikeConfigInputs): Config =>
  ({
    extends: extendsConfig,
    keepScrollPosition: true,
    onRenderHtml: "import:@bitcart/vike-app-sdk/lifecycle/render-html:onRenderHtml",

    passToClient: [
      "localeId",
      "posixLocaleId",
      "messages",
      "metadata",
      ...(typeof passToClient === "string" ? [passToClient] : passToClient),
    ],

    prerender: { enable: true, parallel: false },
    ssr,
    trailingSlash: false,

    //* Disables vike-react's default viewport tag; the canonical one (with
    //* `viewport-fit=cover` so `env(safe-area-inset-*)` resolves to real
    //* values on iOS) is emitted by @bitcart/vike-app-sdk's `createHead`.
    viewport: null,

    htmlAttributes: {
      prefix: "og: http://ogp.me/ns#",
      suppressHydrationWarning: true,
    },
  }) as Config
