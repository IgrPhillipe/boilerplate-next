import { resolve } from "path";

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
			"@": resolve(__dirname, "src"),
			"@components": resolve(__dirname, "src/components"),
			"@features": resolve(__dirname, "src/features"),
			"@config": resolve(__dirname, "src/config"),
			"@lib": resolve(__dirname, "src/lib"),
			"@services": resolve(__dirname, "src/services"),
			"@server": resolve(__dirname, "src/server"),
			"@providers": resolve(__dirname, "src/providers"),
			"@styles": resolve(__dirname, "src/styles"),
			"@assets": resolve(__dirname, "src/assets"),
		},
	},
});
