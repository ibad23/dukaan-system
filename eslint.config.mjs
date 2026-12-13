import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import unusedImports from "eslint-plugin-unused-imports";

// Layer boundaries (see agents/general.md). Each pattern matches both "@/..." and relative imports.
// The Prisma client (generated/prisma/client) is runtime-restricted; its enums
// (generated/prisma/enums) are plain values and may be imported anywhere.
// ESLint replaces (does not merge) a rule's options per file, so every block below
// lists the full set of patterns that applies to its files.
const noRuntimePrisma = {
  regex:
    "^@prisma/client(/|$)|(^|/)generated/prisma(/client)?$|(^|/)server/db$|^(\\.\\./)+db$",
  allowTypeImports: true,
  message:
    "Only server/repositories/ may use the database client. Call a repository from a service instead.",
};
const noServerInUi = {
  regex: "(^@/|/)server(/|$)",
  allowTypeImports: true,
  message:
    "components/ must not import backend code. Load data in app/ (page, layout, Server Action) and pass it down as props, or call an API route.",
};
const noUiInServer = {
  regex: "(^@/|/)(app|components)(/|$)",
  message: "server/ must not import from app/ or components/.",
};
const noServicesInRepositories = {
  regex: "(^@/|/)server/services(/|$)|^\\.\\./services(/|$)",
  message:
    "Repositories must not call services. Orchestration belongs in services.",
};

const restrictImports = (...patterns) => ({
  "@typescript-eslint/no-restricted-imports": ["error", { patterns }],
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
      "unused-imports": unusedImports,
    },
    rules: {
      curly: ["error", "all"],
      eqeqeq: ["error", "always"],
      "require-await": "error",
      "@typescript-eslint/ban-ts-comment": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@typescript-eslint/no-unused-vars": "off",
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "error",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: restrictImports(noRuntimePrisma),
  },
  {
    files: ["components/**/*.{ts,tsx}"],
    rules: restrictImports(noRuntimePrisma, noServerInUi),
  },
  {
    files: ["server/**/*.ts"],
    rules: restrictImports(noRuntimePrisma, noUiInServer),
  },
  {
    files: ["server/repositories/**/*.ts"],
    rules: restrictImports(noUiInServer, noServicesInRepositories),
  },
  {
    files: ["server/db.ts"],
    rules: restrictImports(noUiInServer),
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "generated/**",
  ]),
]);

export default eslintConfig;
