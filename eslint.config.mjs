import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Accessibility: full strict ruleset (Next enables only a subset by
  // default) — every missing/incorrect ARIA usage becomes a lint error
  // in the editor and in `npm run lint`. Only the rules are added here;
  // the plugin itself is already registered by eslint-config-next.
  {
    name: "jsx-a11y/strict-rules",
    rules: jsxA11y.flatConfigs.strict.rules,
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
