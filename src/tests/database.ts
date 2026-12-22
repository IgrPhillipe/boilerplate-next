import { execFileSync } from "node:child_process";

import "dotenv/config";
import { Client } from "pg";

import { readDatabaseUrl } from "@/config/database";

/** The URL of a database on the server in `.env`. */
export const databaseUrl = (database: string) => {
	const url = readDatabaseUrl({ ...process.env, DB_NAME: database });
	if (!url) throw new Error("DB_* are not set; copy .env.example to .env");
	return url;
};

/** Runs against the server's maintenance database, which always exists. */
const withAdminClient = async (run: (client: Client) => Promise<unknown>) => {
	const client = new Client({ connectionString: databaseUrl("postgres") });
	await client.connect();
	try {
		await run(client);
	} finally {
		await client.end();
	}
};

/**
 * Creates a database named `name`, replacing a leftover one, and applies every
 * migration to it. Returns the function that drops it. The development
 * database is never touched.
 */
export const createTestDatabase = async (name: string) => {
	const dropDatabase = () =>
		withAdminClient((client) =>
			client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`),
		);

	await dropDatabase();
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

	return dropDatabase;
};
