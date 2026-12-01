import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Registry source. The shadcn CLI rewrites every JSX `asChild` attribute into Base UI's
    // `render` prop when the project uses a base-* style, which breaks these Radix components.
    // Spread it instead (`{...{ asChild: true }}`): the CLI leaves spreads alone.
    files: ["components/ui/**/*.tsx", "components/retro/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='asChild']",
          message:
            "Write {...{ asChild: true }} instead: shadcn add turns a JSX asChild attribute into `render` in base-* projects.",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
])

export default eslintConfig
