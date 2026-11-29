import nextConfig from "eslint-config-next/core-web-vitals";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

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
];

export default eslintConfig;
