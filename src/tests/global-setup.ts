import { randomBytes } from "node:crypto";

import type { TestProject } from "vitest/node";

import { createTestDatabase, databaseUrl } from "@/tests/database";

declare module "vitest" {
	export interface ProvidedContext {
		testDatabaseUrl: string;
	}
}

/**
 * Runs once per `vitest run --project db`: creates a database named for this
 * run, applies every migration to it, hands its URL to the tests and drops it
 * at the end.
 */
const setup = async (project: TestProject) => {
	const { DB_NAME } = process.env;
	if (!DB_NAME)
		throw new Error("DB_NAME is not set; copy .env.example to .env");
	const name = `${DB_NAME}_test_${randomBytes(4).toString("hex")}`;

	const dropDatabase = await createTestDatabase(name);
	project.provide("testDatabaseUrl", `${databaseUrl(name)}?schema=public`);

	return dropDatabase;
};

export default setup;
