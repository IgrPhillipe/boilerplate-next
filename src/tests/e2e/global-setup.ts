import { execFileSync } from "node:child_process";

import { Client } from "pg";

import { databaseUrl, E2E_DB_NAME } from "@/tests/fixtures/e2e";

const dropDatabase = async () => {
	const client = new Client({ connectionString: databaseUrl("postgres") });
	await client.connect();
	await client.query(`DROP DATABASE IF EXISTS "${E2E_DB_NAME}" WITH (FORCE)`);
	await client.end();
};

/**
 * Creates and migrates the journeys' database before the first test, and drops
 * it at the end. The app under test connects on its first query, so it may
 * start before this runs.
 */
const globalSetup = async () => {
	await dropDatabase();
	execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
		env: { ...process.env, DB_NAME: E2E_DB_NAME },
		stdio: "inherit",
	});

	return dropDatabase;
};

export default globalSetup;
