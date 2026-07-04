import { dirname } from "path";
import { fileURLToPath } from "url";

import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
	{ ignores: [".claude/**", ".cursor/**", ".agents/**"] },
	...compat.extends("next/core-web-vitals", "next/typescript"),
	{
		rules: {
			"func-style": ["error", "expression", { allowArrowFunctions: true }],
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
