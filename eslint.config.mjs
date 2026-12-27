import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    ".open-next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored verbatim from bilalgursen/liquid-glass (onemorethink.dev).
    // Do not lint or alter shader/engine constants locally.
    "src/components/liquid-glass/**",
  ]),
]);

export default eslintConfig;
