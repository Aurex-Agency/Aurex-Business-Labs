import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    "artifacts/**",
    "**/* 2.tsx",
    "**/* 2.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
