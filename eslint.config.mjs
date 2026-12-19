import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import vitest from "@vitest/eslint-plugin";
import nextConfig from "eslint-config-next/core-web-vitals";
import playwright from "eslint-plugin-playwright";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

const FIXED_WAIT = "Wait for an outcome, never a fixed time.";

// Test titles state a behavior (docs/testing.md, section 3).
const titleRules = (plugin) => ({
	[`${plugin}/valid-title`]: [
		"error",
		{ disallowedWords: ["should", "works", "correctly", "properly", "test"] },
	],
	[`${plugin}/prefer-lowercase-title`]: [
		"error",
		{ ignoreTopLevelDescribe: true },
	],
});

const SPEC_FILES = ["src/**/*.spec.{ts,tsx}"];
const E2E_FILES = ["src/tests/e2e/**/*.ts"];

const eslintConfig = [
	{
		ignores: [
			".claude/**",
			".cursor/**",
			".agents/**",
			"public/**",
			"test-artifacts/**",
			"src/server/db/generated/**",
		],
	},
	...nextConfig,
	...tseslint.configs.recommendedTypeChecked.map((config) => ({
		...config,
		files: ["**/*.{ts,tsx,mts,cts}"],
	})),
	{
		files: ["**/*.{ts,tsx,mts,cts}"],
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		rules: {
			"@typescript-eslint/no-unused-vars": [
				"error",
				{ argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
			],
		},
	},
	{
		rules: {
			"func-style": ["error", "expression", { allowArrowFunctions: true }],
		},
	},
	{
		plugins: { "unused-imports": unusedImports },
		rules: {
			"unused-imports/no-unused-imports": "error",
		},
	},
	{
		files: ["src/components/ui/**/*.{ts,tsx}", "src/lib/utils.ts"],
		rules: { "func-style": "off" },
	},
	{
		files: SPEC_FILES,
		...vitest.configs.recommended,
		rules: {
			...vitest.configs.recommended.rules,
			...titleRules("vitest"),
			"vitest/consistent-test-it": [
				"error",
				{ fn: "test", withinDescribe: "test" },
			],
			"vitest/expect-expect": "error",
			"vitest/no-conditional-in-test": "error",
			"vitest/no-disabled-tests": "error",
			"vitest/no-focused-tests": "error",
		},
	},
	{
		files: E2E_FILES,
		...playwright.configs["flat/recommended"],
		rules: {
			...playwright.configs["flat/recommended"].rules,
			...titleRules("playwright"),
			"playwright/expect-expect": "error",
			"playwright/no-conditional-in-test": "error",
			"playwright/no-focused-test": "error",
			"playwright/no-skipped-test": [
				"error",
				{ allowConditional: false, disallowFixme: true },
			],
			"playwright/no-wait-for-timeout": "error",
			// Playwright fixtures call `use`, which is not React's hook.
			"react-hooks/rules-of-hooks": "off",
		},
	},
	{
		// A skipped test needs `-- <reason>` on its eslint-disable comment.
		files: [...SPEC_FILES, ...E2E_FILES],
		plugins: { "@eslint-community/eslint-comments": eslintComments },
		rules: {
			"@eslint-community/eslint-comments/require-description": "error",
			// No try and no fixed wait in a test (docs/testing.md, sections 4 and 5).
			"no-restricted-syntax": [
				"error",
				{
					selector:
						"CallExpression:matches([callee.name='test'], [callee.object.name='test'], [callee.callee.object.name='test']) TryStatement",
					message: "No try in a test body: assert on the outcome.",
				},
			],
			"no-restricted-globals": [
				"error",
				{ name: "setTimeout", message: FIXED_WAIT },
				{ name: "setInterval", message: FIXED_WAIT },
			],
			"no-restricted-properties": [
				"error",
				{ object: "window", property: "setTimeout", message: FIXED_WAIT },
				{ object: "window", property: "setInterval", message: FIXED_WAIT },
				{ object: "globalThis", property: "setTimeout", message: FIXED_WAIT },
				{ object: "globalThis", property: "setInterval", message: FIXED_WAIT },
			],
			"no-restricted-imports": [
				"error",
				{ name: "node:timers/promises", message: FIXED_WAIT },
				{ name: "timers/promises", message: FIXED_WAIT },
			],
		},
	},
];

export default eslintConfig;
