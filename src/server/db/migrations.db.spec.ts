import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { Client } from "pg";
import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	inject,
	test,
} from "vitest";

/** Each test rebuilds the database as the migration before this one left it, in a schema of its own. */
const SCHEMA = "migration_test";

const migration = (name: string) =>
	readFileSync(
		resolve(import.meta.dirname, "migrations", name, "migration.sql"),
		"utf8",
	);

const INIT = migration("20261129024056_init");
const BETTER_AUTH = migration("20261219120000_better_auth");

const client = new Client({ connectionString: inject("testDatabaseUrl") });

const insertUser = (emailVerified: string | null) =>
	client.query(
		`INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "updatedAt")
		VALUES ('user-1', 'Ana Lima', 'ana@example.test', $1, 'https://example.test/ana.png', now())`,
		[emailVerified],
	);

beforeAll(() => client.connect());
afterAll(async () => {
	await client.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
	await client.end();
});
beforeEach(async () => {
	await client.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
	await client.query(`CREATE SCHEMA ${SCHEMA}`);
	await client.query(`SET search_path TO ${SCHEMA}`);
	await client.query(INIT);
});

describe("migration 20261219120000_better_auth", () => {
	test("a user with a verification date is verified after it runs", async () => {
		await insertUser("2026-01-10 09:00:00");

		await client.query(BETTER_AUTH);

		const { rows } = await client.query(`SELECT "emailVerified" FROM "User"`);
		expect(rows).toEqual([{ emailVerified: true }]);
	});

	test("a user without a verification date is unverified after it runs", async () => {
		await insertUser(null);

		await client.query(BETTER_AUTH);

		const { rows } = await client.query(`SELECT "emailVerified" FROM "User"`);
		expect(rows).toEqual([{ emailVerified: false }]);
	});

	test("a user keeps their name, e-mail and image after it runs", async () => {
		await insertUser(null);

		await client.query(BETTER_AUTH);

		const { rows } = await client.query(
			`SELECT "id", "name", "email", "image" FROM "User"`,
		);
		expect(rows).toEqual([
			{
				id: "user-1",
				name: "Ana Lima",
				email: "ana@example.test",
				image: "https://example.test/ana.png",
			},
		]);
	});

	test("a GitHub link keeps its account id, tokens and expiry after it runs", async () => {
		await insertUser(null);
		await client.query(
			`INSERT INTO "Account" ("userId", "type", "provider", "providerAccountId",
				"access_token", "refresh_token", "expires_at", "scope", "updatedAt")
			VALUES ('user-1', 'oauth', 'github', '1001', 'fake-access-token',
				'fake-refresh-token', 1768489200, 'read:user,user:email', now())`,
		);

		await client.query(BETTER_AUTH);

		const { rows } = await client.query(
			`SELECT "userId", "providerId", "accountId", "accessToken", "refreshToken",
				"accessTokenExpiresAt"::TEXT AS "expiresAt", "scope" FROM "Account"`,
		);
		expect(rows).toEqual([
			{
				userId: "user-1",
				providerId: "github",
				accountId: "1001",
				accessToken: "fake-access-token",
				refreshToken: "fake-refresh-token",
				expiresAt: "2026-01-15 15:00:00",
				scope: "read:user,user:email",
			},
		]);
	});
});
