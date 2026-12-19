import { execFileSync } from "node:child_process";

import "dotenv/config";
import { Client } from "pg";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD } = process.env;

/** The URL of a database on the server in `.env`. */
export const databaseUrl = (database: string) =>
	`postgresql://${encodeURIComponent(DB_USER ?? "")}:${encodeURIComponent(DB_PASSWORD ?? "")}@${DB_HOST}:${DB_PORT}/${database}`;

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
