import next from "@next/eslint-plugin-next";
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

// For the server, the engine and the web page. The app has its own, with Expo's rules.
export default defineConfig([
  { ignores: ["**/dist/**", "**/.data/**", "**/.next/**", "**/next-env.d.ts", "client/**"] },
  {
    files: ["**/*.ts", "**/*.tsx"],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },
  { files: ["web/src/**"], ...reactHooks.configs.flat.recommended },
  {
    files: ["web/src/**"],
    ...next.configs["core-web-vitals"],
    rules: {
      ...next.configs["core-web-vitals"].rules,
      // Only for the older "pages" folder, which it looks for in vain.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  {
    // Tests read replies as plain JSON, which has no types.
    files: ["**/test/**", "**/__tests__/**"],
    rules: {
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
    },
  },
]);
