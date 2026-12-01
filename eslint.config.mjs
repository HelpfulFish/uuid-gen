import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import unusedImports from "eslint-plugin-unused-imports";
import prettierRecommended from "eslint-plugin-prettier/recommended";

export default tseslint.config(
  {
    ignores: ["**/*.js", "node_modules", "build", "dist", "**/*.config.*", "jest.setup.ts"],
  },
  js.configs.recommended,
  react.configs.flat.recommended,
  {
    // keep the same hook rules as before the upgrade; v7 also adds the stricter React Compiler rules
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  ...tseslint.configs.recommended,
  prettierRecommended,
  {
    languageOptions: {
      ecmaVersion: 2018,
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node, ...globals.jest, chrome: "readonly" },
    },
    plugins: {
      "unused-imports": unusedImports,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      semi: ["error", "always"],
      "no-console": ["warn"],
      "unused-imports/no-unused-imports": "error",
      "react/react-in-jsx-scope": "off",
      "react/jsx-filename-extension": [1, { extensions: [".tsx"] }],
    },
  }
);
