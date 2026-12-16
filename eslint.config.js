// One ESLint config for the whole workspace. Run from the root: `pnpm lint`.
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import pluginVue from "eslint-plugin-vue";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "**/node_modules/",
    "**/dist/",
    "**/.vercel/",
    "backend/src/generated/",
    "frontend/auto-imports.d.ts",
    "frontend/components.d.ts",
  ]),

  // Shared rules for every file
  js.configs.recommended,
  tseslint.configs.recommended,

  // Vue single-file components, with TypeScript inside <script>
  pluginVue.configs["flat/recommended"],
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
  },

  // TypeScript already reports undefined names, and Nuxt UI auto-imports (ref, computed…) would be false positives
  {
    files: ["**/*.ts", "**/*.vue"],
    rules: { "no-undef": "off" },
  },

  // Backend and config files run in Node
  {
    files: ["backend/**/*.ts", "*.js", "frontend/vite.config.ts"],
    languageOptions: { globals: globals.node },
  },

  // Frontend app code runs in the browser
  {
    files: ["frontend/src/**/*.{ts,vue}"],
    languageOptions: { globals: globals.browser },
    rules: {
      // Single-word names (Dashboard, Footer) are fine in single-file components
      "vue/multi-word-component-names": "off",
    },
  },

  // Must stay last: turns off rules that clash with Prettier's formatting
  prettier,
]);
