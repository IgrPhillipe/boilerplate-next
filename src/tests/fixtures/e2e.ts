import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import "dotenv/config";

import { readDatabaseUrl } from "@/config/database";
import { TIME_ZONE } from "@/tests/fixtures/clock";
import { SERVER_ENV } from "@/tests/fixtures/env";

/** Where Playwright starts the app under test. */
export const APP_URL = "http://localhost:3000";

/** The journeys' database: `src/tests/e2e/global-setup.ts` creates and migrates it for each run. */
export const E2E_DB_NAME = `${process.env.DB_NAME}_e2e`;

/** The URL of a database on the server in `.env`. */
export const databaseUrl = (database: string) => {
	const url = readDatabaseUrl({ ...process.env, DB_NAME: database });
	if (!url) throw new Error("DB_* are not set; copy .env.example to .env");
	return url;
};

/**
 * What the app under test runs with, over `.env`: its own database, and the
 * test secret, so the journey fixtures can open sessions it accepts. The GitHub
 * app is made up, and `fakeGitHub.ts` answers the server's calls to GitHub.
 */
export const E2E_SERVER_ENV = {
	TZ: TIME_ZONE,
	DB_NAME: E2E_DB_NAME,
	BETTER_AUTH_SECRET: SERVER_ENV.BETTER_AUTH_SECRET,
	BETTER_AUTH_URL: APP_URL,
	// Journeys replace external APIs with the MSW worker (`src/mocks/`).
	NEXT_PUBLIC_API_MOCKING: "on",
	GITHUB_CLIENT_ID: "fake-github-client-id",
	GITHUB_CLIENT_SECRET: "fake-github-client-secret",
	NODE_OPTIONS: `--import=${pathToFileURL(resolve(import.meta.dirname, "fakeGitHub.ts")).href}`,
};
