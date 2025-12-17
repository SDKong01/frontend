import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
    // TODO: // Reason for added rules:
    // - Disabled `@typescript-eslint/no-explicit-any`: Temporarily allow usage of `any` type where typing is complex or incomplete.
    // - Disabled `react/no-unescaped-entities`: Prevent unnecessary lint errors for apostrophes or special characters in JSX text.
    // - Disabled `react-hooks/exhaustive-deps`: Avoid warnings during development when dependencies in hooks are intentionally excluded.
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "react/no-unescaped-entities": "off",
      "react-hooks/exhaustive-deps": "off",
    },
  },
];

export default eslintConfig;

