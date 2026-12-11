import { lingui } from "@lingui/vite-plugin"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import UnoCSS from "unocss/vite"
import { defineConfig } from "vite"

import { NODE_ENV_VITE_CONFIG } from "./node-env.ts"
import { embedScripts } from "./vite-embed-scripts.ts"

const DEV_ENV_PORT = 3002

//* https://vitejs.dev/config/
export default defineConfig({
  envPrefix: "BITCART_",

  server: {
    allowedHosts: [".internal", ".local"],
    port: DEV_ENV_PORT,
    strictPort: true,
  },

  preview: {
    //! The prerender fetches this server at `localhost`, which glibc can resolve to ::1 for listening
    //! but to 127.0.0.1 for connecting in containers without IPv6 (TanStack/router#6275).
    host: "127.0.0.1",
    port: DEV_ENV_PORT,
    strictPort: true,
  },

  plugins: [
    devtools({ consolePiping: { enabled: false } }),
    UnoCSS(),

    tanstackStart({
      spa: {
        enabled: true,

        //* The shell is rendered at this path, and the app has no `/` route.
        maskPath: "/i/_shell",

        prerender: { enabled: true },
      },
    }),

    //! Both run in Vite's "pre" stage in this order: Lingui macros must expand before React
    //! Compiler hoists JSX out of `<Trans>`, or the message ids stop matching the catalogs.
    lingui({ macroTransform: true }),
    viteReact({ compiler: true }),
    embedScripts(),
  ],

  resolve: {
    tsconfigPaths: true,
  },

  define: NODE_ENV_VITE_CONFIG,

  build: {
    assetsDir: "checkout/assets",
    sourcemap: true,
  },
})
