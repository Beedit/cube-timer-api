import js from "@eslint/js";
import globals from "globals";
import tseslint, { parser } from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import stylistic from "@stylistic/eslint-plugin";

export default defineConfig([
    {
        files: ["**/*.{js,mjs,cjs,ts,mts,cts,tsx,jsx}"],
        plugins: {
            js,
            "@stylistic": stylistic,
        },
        rules: {
            "@stylistic/indent": ["error", 4],
            "@stylistic/semi": ["error", "always"],
            "@stylistic/no-extra-semi": "error",
            "@stylistic/line-comment-position": ["error", { position: "above" }],
            "@stylistic/no-mixed-operators": "error",
            "@typescript-eslint/no-unsafe-type-assertion": "error",

            "@stylistic/quotes": ["warn", "double"],
            "@stylistic/array-bracket-spacing": ["warn", "never", { singleValue: false }],
            "@stylistic/semi-style": ["warn", "last"],
            "@stylistic/brace-style": ["error", "1tbs"],
            "prefer-const": ["error", { destructuring: "all" }],
        },
        extends: ["js/recommended", stylistic.configs.recommended, tseslint.configs.recommended, tseslint.configs.strictTypeChecked],
        languageOptions: {
            globals: globals.node,
            parserOptions: {
                projectService: true,
            }
        },
    },
    globalIgnores(
        [
            "out/**",
            "build/**",
            ".vscode",
            "node_modules",
            "dist/**",
        ],
    ),
]);
