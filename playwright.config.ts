import { defineConfig, devices } from "@playwright/test";

import { TIME_ZONE } from "@/tests/fixtures/clock";

export default defineConfig({
	testDir: "./src/tests/e2e",
	// Flat <area>.e2e.ts files only: Playwright matches a string against the
	// basename, so a nested file would still match; a regex sees the whole path.
	testMatch: /src\/tests\/e2e\/[^/]+\.e2e\.ts$/,
	fullyParallel: true,
	forbidOnly: true,
	retries: 0,
	workers: process.env.CI ? 1 : undefined,
	outputDir: "./test-artifacts/playwright/results",
	reporter: [["html", { outputFolder: "./test-artifacts/playwright/report" }]],
	use: {
		baseURL: "http://localhost:3000",
		locale: "en-US",
		timezoneId: TIME_ZONE,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:3000",
		reuseExistingServer: !process.env.CI,
		env: { TZ: TIME_ZONE },
	},
});
