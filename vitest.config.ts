import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

/** Modules on the sensitive list (docs/testing-stack.md, section 2). */
const SENSITIVE_MODULES = [
	"src/config/*.ts",
	"src/server/auth/callbackUrl.ts",
	"src/server/auth/config.ts",
	"src/server/auth/flows.ts",
	"src/server/auth/index.ts",
	"src/server/auth/session.ts",
	"src/server/trpc/causeChain.ts",
	"src/server/trpc/context.ts",
	"src/server/trpc/index.ts",
	"src/server/trpc/logTrpcError.ts",
	"src/server/trpc/routers/userRouter.ts",
	"src/mocks/refuseUnhandledApiCall.ts",
	"src/lib/http.ts",
	"src/lib/leaveSession.ts",
	"src/lib/reloadWhenThawed.ts",
	"src/lib/retry.ts",
	"src/lib/trpcLink.ts",
	"src/lib/trpcUrl.ts",
	"src/proxy.ts",
	"src/features/shared/schemas/primitives.ts",
	"src/features/shared/utils/**/*.ts",
];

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
		},
	},
});
