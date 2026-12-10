import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...(cloudflare.ignorePatterns ?? []), "next-env.d.ts"],
  // nextjs is not enabled by the preset. The rest is listed because setting plugins replaces the oxlint defaults.
  plugins: ["eslint", "typescript", "unicorn", "oxc", "react", "jsx-a11y", "nextjs", "import"],
  rules: {
    "jsx-a11y/anchor-is-valid": "error",
    "jsx-a11y/aria-props": "error",
    "jsx-a11y/aria-proptypes": "error",
    "jsx-a11y/aria-role": "error",
    "jsx-a11y/aria-unsupported-elements": "error",
    "jsx-a11y/click-events-have-key-events": "error",
    "jsx-a11y/heading-has-content": "error",
    "jsx-a11y/html-has-lang": "error",
    "jsx-a11y/iframe-has-title": "error",
    "jsx-a11y/img-redundant-alt": "error",
    "jsx-a11y/interactive-supports-focus": "error",
    "jsx-a11y/label-has-associated-control": "error",
    "jsx-a11y/mouse-events-have-key-events": "error",
    "jsx-a11y/no-aria-hidden-on-focusable": "error",
    "jsx-a11y/no-autofocus": "error",
    "jsx-a11y/no-noninteractive-element-interactions": "error",
    "jsx-a11y/no-redundant-roles": "error",
    "jsx-a11y/no-static-element-interactions": "error",
    "jsx-a11y/role-has-required-aria-props": "error",
    "jsx-a11y/role-supports-aria-props": "error",
    "jsx-a11y/scope": "error",
    "jsx-a11y/tabindex-no-positive": "error",
    "nextjs/no-img-element": "error",
    "nextjs/no-html-link-for-pages": "error",
    "nextjs/no-head-element": "error",
    "nextjs/no-sync-scripts": "error",
    "nextjs/no-async-client-component": "error",
    "nextjs/no-before-interactive-script-outside-document": "error",
    "import/no-cycle": ["error", { ignoreTypes: false }],
    "import/no-duplicates": "error",
  },
  overrides: [
    {
      // oxlint type information reports these assertions as redundant, but tsc rejects the code without them.
      files: ["tests/useHover.test.ts", "tests/useInterval.test.ts"],
      rules: { "typescript/no-unnecessary-type-assertion": "off" },
    },
    {
      // Tests build partial DOM and React event doubles on purpose.
      files: ["tests/**"],
      rules: {
        "typescript/no-unsafe-type-assertion": "off",
        "quality/no-chained-type-assertions": "off",
        "quality/no-known-value-widening": "off",
      },
    },
    {
      // These wrappers accept any function, so their constraint has to return the top type.
      files: [
        "hooks/useDebounceCallback.ts",
        "hooks/useEventCallback.ts",
        "hooks/useRafCallback.ts",
        "hooks/useThrottleCallback.ts",
      ],
      rules: { "quality/no-unknown-returns": "off" },
    },
    {
      // instanceof is the standard DOM narrowing in the hooks; the alternatives lose the type.
      files: ["hooks/**"],
      rules: { "@nkzw/no-instanceof": "off" },
    },
    {
      // Async handlers in JSX attributes are fine; promises in other void positions stay reported.
      files: ["**/*.tsx"],
      rules: {
        "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
      },
    },
    {
      // import * as React is the shadcn component convention; other namespaces stay banned.
      files: ["**/*"],
      rules: { "import/no-namespace": ["error", { ignore: ["react"] }] },
    },
    {
      files: ["scripts/**"],
      rules: { "no-console": "off" },
    },
  ],
});
