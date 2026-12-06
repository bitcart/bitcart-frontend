import type { IConfiguration } from "dependency-cruiser"

export const baseDependencyCruiserConfig = {
  options: {
    reporterOptions: {
      dot: {
        collapsePattern: [
          //* Registry packages collapse to their `node_modules` path, and workspace packages to their bare names.
          "node_modules/[.]pnpm/[^/]+|node_modules/(?!@bitcart/)(?:@[^/]+/[^/]+|[^/]+)|@[^/]+/[^/]+",
          "^(?:src|dist)/.+/_?generated(?=/)",
        ],

        theme: {
          edge: {
            arrowhead: "vee",
            arrowsize: "2",
            color: "#66666675",
            penwidth: "2",
          },

          graph: {
            compound: true,

            //! Replaces dependency-cruiser's default "Helvetica-bold", which the WASM Graphviz in
            //! `scripts/generate-graphviz.ts` has no metrics for. That script bolds cluster labels.
            fontname: "Helvetica",
            fontsize: 16,
            newrank: true,
            nodesep: 0.15,
            ranksep: 1,

            //* Do not use `ortho`: graphviz 2.43's orthogonal router sizes its trapezoid table
            //* upfront and overflows on big graphs, while also being ~190x slower than `polyline`.
            splines: "polyline",
          },

          node: {
            fontsize: 16,
            height: 0.75,
          },
        },
      },
    },
  },
} satisfies IConfiguration
