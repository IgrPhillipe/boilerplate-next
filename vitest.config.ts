import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

/** Modules on the sensitive list (docs/testing.md, section 2). */
const SENSITIVE_MODULES = ["src/config/*.ts", "src/server/trpc/index.ts"];

export default defineConfig({
	test: {
		environment: "node",
		setupFiles: ["./vitest.setup.ts"],
		include: ["src/**/*.spec.{ts,tsx}"],
		coverage: {
			provider: "v8",
			reportsDirectory: "./test-artifacts/coverage",
			include: ["src/**/*.{ts,tsx}"],
			exclude: [
				"src/**/*.spec.{ts,tsx}",
				"src/tests/**",
				"src/server/db/generated/**",
			],
			thresholds: Object.fromEntries(
				SENSITIVE_MODULES.map((glob) => [glob, { lines: 90, branches: 90 }]),
			),
		},
	},
	resolve: {
		alias: {
			"@": resolve(import.meta.dirname, "src"),
			"@components": resolve(import.meta.dirname, "src/components"),
			"@features": resolve(import.meta.dirname, "src/features"),
			"@config": resolve(import.meta.dirname, "src/config"),
			"@lib": resolve(import.meta.dirname, "src/lib"),
			"@services": resolve(import.meta.dirname, "src/services"),
			"@server": resolve(import.meta.dirname, "src/server"),
			"@providers": resolve(import.meta.dirname, "src/providers"),
			"@styles": resolve(import.meta.dirname, "src/styles"),
			"@assets": resolve(import.meta.dirname, "src/assets"),
		},
	},
});
