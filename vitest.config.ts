import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "node",
		setupFiles: ["./vitest.setup.ts"],
		projects: [
			{
				// Rules and contracts without a database: `pnpm test`.
				extends: true,
				test: {
					name: "unit",
					include: ["src/**/*.spec.{ts,tsx}", "*.spec.ts"],
					exclude: ["src/**/*.db.spec.ts", "src/**/*.start.spec.ts"],
				},
			},
			{
				// Contracts against a test database made for the run: `pnpm test:e2e`.
				// Files that share a database run one at a time.
				extends: true,
				test: {
					name: "db",
					include: ["src/**/*.db.spec.ts"],
					globalSetup: ["./src/tests/global-setup.ts"],
					setupFiles: ["./src/tests/setup-db.ts"],
					fileParallelism: false,
				},
			},
			{
				// Contracts of the production server: `pnpm test:start`, after `pnpm build`.
				extends: true,
				test: {
					name: "start",
					include: ["src/**/*.start.spec.ts"],
					testTimeout: 30_000,
				},
			},
		],
		coverage: {
			provider: "v8",
			reportsDirectory: "./test-artifacts/coverage",
			include: ["src/**/*.{ts,tsx}"],
			exclude: [
				"src/**/*.spec.{ts,tsx}",
				"src/tests/**",
				"src/server/db/generated/**",
			],
		},
	},
	resolve: {
		alias: {
			"@": resolve(import.meta.dirname, "src"),
		},
	},
});
