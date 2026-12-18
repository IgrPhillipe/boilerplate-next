import { defineConfig, devices } from "@playwright/test";

import { TIME_ZONE } from "@/tests/fixtures/clock";

export default defineConfig({
	testDir: "./src/tests/e2e",
	testMatch: "**/*.e2e.ts",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	outputDir: "./test-artifacts/playwright/results",
	reporter: [["html", { outputFolder: "./test-artifacts/playwright/report" }]],
	use: {
		baseURL: "http://localhost:3000",
		locale: "en-US",
		timezoneId: TIME_ZONE,
		trace: "on-first-retry",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:3000",
		reuseExistingServer: !process.env.CI,
	},
});
