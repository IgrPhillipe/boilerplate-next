import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

import "dotenv/config";
import { Client } from "pg";
import type { TestProject } from "vitest/node";

declare module "vitest" {
	export interface ProvidedContext {
		testDatabaseUrl: string;
	}
}

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;

const urlFor = (database: string) =>
	`postgresql://${encodeURIComponent(DB_USER ?? "")}:${encodeURIComponent(DB_PASSWORD ?? "")}@${DB_HOST}:${DB_PORT}/${database}`;

/** Runs against the server's maintenance database, which always exists. */
const withAdminClient = async (run: (client: Client) => Promise<unknown>) => {
	const client = new Client({ connectionString: urlFor("postgres") });
	await client.connect();
	try {
		await run(client);
	} finally {
		await client.end();
	}
};

/**
 * Runs once per `vitest run --project db`: creates a database named for this
 * run, applies every migration to it, hands its URL to the tests and drops it
 * at the end. The development database is never touched.
 */
const setup = async (project: TestProject) => {
	if (!DB_NAME)
		throw new Error("DB_NAME is not set; copy .env.example to .env");
	const name = `${DB_NAME}_test_${randomBytes(4).toString("hex")}`;
	const dropDatabase = () =>
		withAdminClient((client) =>
			client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`),
		);

	await withAdminClient((client) => client.query(`CREATE DATABASE "${name}"`));
	try {
		execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
			env: { ...process.env, DB_NAME: name },
			stdio: "pipe",
		});
	} catch (error) {
		await dropDatabase();
		const { stdout, stderr } = error as { stdout?: Buffer; stderr?: Buffer };
		throw new Error(
			`prisma migrate deploy failed:\n${stdout?.toString()}${stderr?.toString()}`,
			{ cause: error },
		);
	}

	project.provide("testDatabaseUrl", `${urlFor(name)}?schema=public`);

	return dropDatabase;
};

export default setup;
