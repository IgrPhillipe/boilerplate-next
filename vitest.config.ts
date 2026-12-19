import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

/** Modules on the sensitive list (docs/testing-stack.md, section 2). */
const SENSITIVE_MODULES = [
	"src/config/*.ts",
	"src/server/trpc/index.ts",
	"src/proxy.ts",
	"src/features/shared/schemas/primitives.ts",
	"src/features/shared/utils/**/*.ts",
];

export default defineConfig({
	test: {
		environment: "node",
		setupFiles: ["./vitest.setup.ts"],
		// next-auth imports "next/server" without an extension, which Node's ESM
		// loader refuses; Vite resolves it.
		server: { deps: { inline: ["next-auth"] } },
		projects: [
			{
				// Rules and contracts without a database: `pnpm test`.
				extends: true,
				test: {
					name: "unit",
					include: ["src/**/*.spec.{ts,tsx}"],
					exclude: ["src/**/*.db.spec.ts"],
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
			thresholds: Object.fromEntries(
				SENSITIVE_MODULES.map((glob) => [
					glob,
					{ lines: 90, branches: 90, perFile: true },
				]),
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
