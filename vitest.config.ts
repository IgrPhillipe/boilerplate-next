import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./vitest.setup.ts"],
		include: ["src/tests/unit/**/*.{test,spec}.{ts,tsx}"],
		coverage: {
			provider: "v8",
			reportsDirectory: "./test-artifacts/coverage",
			exclude: ["node_modules", ".next", "src/tests/e2e"],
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
