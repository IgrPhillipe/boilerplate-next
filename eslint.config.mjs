import nextConfig from "eslint-config-next/core-web-vitals";
import unusedImports from "eslint-plugin-unused-imports";

const eslintConfig = [
	{
		ignores: [
			".claude/**",
			".cursor/**",
			".agents/**",
			"src/server/db/generated/**",
		],
	},
	...nextConfig,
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
		files: ["app/**/page.tsx", "app/**/layout.tsx"],
		rules: { "func-style": "off" },
	},
];

export default eslintConfig;
