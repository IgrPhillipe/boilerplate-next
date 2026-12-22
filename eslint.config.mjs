import nextConfig from "eslint-config-next/core-web-vitals";

import { baseRules } from "./standards/eslint.base.mjs";
import { playwrightRules } from "./standards/eslint.e2e.mjs";
import { vitestRules } from "./standards/eslint.tests.mjs";

const eslintConfig = [
	{
		ignores: ["public/**", "test-artifacts/**", "src/server/db/generated/**"],
	},
	...nextConfig,
	...baseRules({ tsconfigRootDir: import.meta.dirname }),
	{
		// shadcn writes these files: its imports are generated code.
		files: ["src/components/ui/**/*.{ts,tsx}"],
		rules: { "no-restricted-imports": "off", "no-restricted-syntax": "off" },
	},
	{
		files: ["src/components/ui/**/*.{ts,tsx}", "src/lib/utils.ts"],
		rules: { "func-style": "off" },
	},
	...vitestRules(["src/**/*.spec.{ts,tsx}", "*.spec.ts"]),
	...playwrightRules(["src/tests/e2e/**/*.ts"]),
	{
		// Playwright fixtures call `use`, which is not React's hook.
		files: ["src/tests/e2e/**/*.ts"],
		rules: { "react-hooks/rules-of-hooks": "off" },
	},
	{
		// Over the limit of docs/testing.md before it existed. This list only
		// shrinks: take a file out when it is rewritten, and never add one.
		files: [
			"src/features/shared/schemas/primitives.spec.ts",
			"src/lib/getQueryClient.spec.ts",
			"src/tests/e2e/auth.e2e.ts",
		],
		rules: { "max-lines": "off" },
	},
];

export default eslintConfig;
