import { defineConfig, devices } from "@playwright/test";

import { TIME_ZONE } from "@/tests/fixtures/clock";
import { APP_URL, E2E_SERVER_ENV } from "@/tests/fixtures/e2e";

export default defineConfig({
	testDir: "./src/tests/e2e",
	// Flat <area>.e2e.ts files only: Playwright matches a string against the
	// basename, so a nested file would still match; a regex sees the whole path.
	testMatch: /src\/tests\/e2e\/[^/]+\.e2e\.ts$/,
	globalSetup: "./src/tests/e2e/global-setup.ts",
	fullyParallel: true,
	forbidOnly: true,
	retries: 0,
	workers: process.env.CI ? 1 : undefined,
	outputDir: "./test-artifacts/playwright/results",
	reporter: [["html", { outputFolder: "./test-artifacts/playwright/report" }]],
	use: {
		baseURL: APP_URL,
		locale: "en-US",
		timezoneId: TIME_ZONE,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm dev",
		url: APP_URL,
		// Never a `pnpm dev` you started: it would run on the development
		// database and your secret, where the journey sessions don't exist.
		reuseExistingServer: false,
		env: E2E_SERVER_ENV,
	},
});
